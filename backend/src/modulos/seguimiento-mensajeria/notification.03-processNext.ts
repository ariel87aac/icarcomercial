import { ServiceUnavailableException } from '@nestjs/common';
import { In } from 'typeorm';
import { randomUUID } from 'node:crypto';
import { Notification } from './entidades/notification.entity';
import { NotificationStatus } from './entidades/tracking.enums';
import { NotificationServiceParte04 } from './notification.04-recoverInterruptedProcessing';

export abstract class NotificationServiceProcessNext extends NotificationServiceParte04 {
  async processNext(): Promise<boolean> {
    const channel = await this.activeChannelWithCredential();
    if (!channel) {
      await this.notifications.update(
        { status: In([NotificationStatus.PENDING, NotificationStatus.RETRY]) },
        {
          status: NotificationStatus.OMITTED,
          processedAt: new Date(),
          omissionReason: 'Envío omitido porque el canal está deshabilitado',
          lastError: null,
        },
      );
      return false;
    }
    const notificationId = await this.dataSource.transaction(async (manager) => {
      const active = await manager.query('SELECT id FROM configuraciones_canal WHERE id = $1 AND activa FOR SHARE', [channel.id]);
      if (!active.length) return null;
      const item = await manager.getRepository(Notification).createQueryBuilder('notification')
        .setLock('pessimistic_write').setOnLocked('skip_locked')
        .where('notification.estado IN (:...states)', { states: [NotificationStatus.PENDING, NotificationStatus.RETRY] })
        .andWhere('notification.proximo_intento_at <= now()')
        .andWhere(`NOT EXISTS (SELECT 1 FROM notificaciones previous
          WHERE previous.pedido_id = notification.pedido_id
          AND previous.estado IN ('PENDIENTE','REINTENTO','PROCESANDO')
          AND (previous.programada_at, previous.orden_cola) < (notification.programada_at, notification.orden_cola))`)
        .andWhere(`NOT EXISTS (SELECT 1 FROM pedidos_mensajes_salida pending
          WHERE pending.pedido_id = notification.pedido_id AND pending.procesado_at IS NULL)`)
        .andWhere(`NOT EXISTS (SELECT 1 FROM actualizaciones_seguimiento pending
          WHERE pending.pedido_id = notification.pedido_id AND NOT pending.notificacion_procesada)`)
        .orderBy('notification.programada_at', 'ASC').addOrderBy('notification.orden_cola', 'ASC').getOne();
      if (!item) return null;
      item.status = NotificationStatus.PROCESSING;
      item.processingToken = randomUUID();
      const configured = Number(this.config.get('NOTIFICATION_PROCESSING_TIMEOUT_MS', 60_000));
      item.processingUntil = new Date(Date.now() + Math.max(Number.isFinite(configured) ? configured : 60_000, channel.timeoutMs + 30_000));
      await manager.getRepository(Notification).save(item);
      return item.id;
    });
    if (!notificationId) return false;
    const item = await this.findOne(notificationId);
    let result;
    try {
      if (!channel.encryptedToken) throw new ServiceUnavailableException('El token de la API de Mensajes no está configurado');
      result = await this.provider.send(channel, item.recipient, item.renderedBody, this.channelTokenCipher.decrypt(channel.encryptedToken));
    } catch (error) {
      const message = error instanceof ServiceUnavailableException ? error.message : 'Configuración de la API de Mensajes no disponible';
      await this.delivery.finish(item, { ok: false, status: null, response: { message }, error: message,
        messageId: null, recoverable: false }, channel.maxRetries, channel.retryDelaySeconds);
      return true;
    }
    await this.delivery.finish(item, result, channel.maxRetries, channel.retryDelaySeconds);
    return true;
  }
}
