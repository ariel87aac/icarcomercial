import { Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { DataSource, EntityManager } from 'typeorm';
import { sanitizeSecrets } from '../../compartido/utilidades/secret-sanitizer.util';
import { WebhookDto } from './dto/tracking.dto';
import { Notification } from './entidades/notification.entity';
import { NotificationAttempt } from './entidades/notification-attempt.entity';
import { NotificationAttemptStatus, NotificationStatus } from './entidades/tracking.enums';
import { ProviderSendResult } from './limite-api.adapter';
import { providerMessageId } from './provider-response';

interface StoredWebhook {
  id: string;
  estado_recibido: 'SENT' | 'DELIVERED' | 'FAILED';
  fecha_evento: Date | null;
  procesado_at: Date;
  contenido_sanitizado: { detail?: string };
}

@Injectable()
export class NotificationDeliveryService {
  constructor(private readonly dataSource: DataSource) {}

  private async lockProvider(manager: EntityManager, messageId: string): Promise<void> {
    await manager.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [`whatsapp:${messageId}`]);
  }

  async webhook(dto: WebhookDto): Promise<{ accepted: true; duplicate: boolean }> {
    const sanitized = (sanitizeSecrets(dto) ?? {}) as Record<string, unknown>;
    const hash = createHash('sha256').update(JSON.stringify(sanitized)).digest('hex');
    return this.dataSource.transaction(async manager => {
      await this.lockProvider(manager, dto.messageId);
      const inserted = await manager.query(`INSERT INTO notificaciones_webhooks
        (evento_externo_id, proveedor_mensaje_id, hash_contenido, estado_recibido,
         contenido_sanitizado, fecha_evento, procesado_at)
        VALUES ($1,$2,$3,$4,$5,$6,now()) ON CONFLICT DO NOTHING RETURNING id`,
      [dto.eventId, dto.messageId, hash, dto.status, sanitized, dto.occurredAt ?? null]);
      const notification = await manager.getRepository(Notification).createQueryBuilder('n')
        .setLock('pessimistic_write').where('n.providerMessageId = :messageId', { messageId: dto.messageId }).getOne();
      if (notification) await this.applyPending(manager, notification);
      return { accepted: true, duplicate: inserted.length === 0 };
    });
  }

  private async applyPending(manager: EntityManager, notification: Notification): Promise<void> {
    if (!notification.providerMessageId) return;
    const rows: StoredWebhook[] = await manager.query(`SELECT * FROM notificaciones_webhooks
      WHERE proveedor_mensaje_id = $1 AND aplicado_at IS NULL
      ORDER BY COALESCE(fecha_evento, procesado_at), id FOR UPDATE`, [notification.providerMessageId]);
    for (const row of rows) {
      const occurredAt = row.fecha_evento ?? row.procesado_at;
      const next = row.estado_recibido === 'DELIVERED' ? NotificationStatus.DELIVERED
        : row.estado_recibido === 'FAILED' ? NotificationStatus.FAILED : NotificationStatus.SENT;
      const stale = notification.providerStatusAt && occurredAt < notification.providerStatusAt;
      const regression = notification.status === NotificationStatus.DELIVERED
        || (notification.status === NotificationStatus.FAILED && next === NotificationStatus.SENT);
      if (!stale && !regression) {
        notification.status = next;
        notification.providerStatusAt = occurredAt;
        notification.processedAt = new Date();
        notification.lastError = next === NotificationStatus.FAILED
          ? row.contenido_sanitizado.detail?.slice(0, 500) || 'Fallo informado por el proveedor' : null;
      }
      await manager.query('UPDATE notificaciones_webhooks SET aplicado_at = now() WHERE id = $1', [row.id]);
    }
    if (rows.length) await manager.getRepository(Notification).save(notification);
  }

  async finish(item: Notification, result: ProviderSendResult, maxRetries: number, retryDelaySeconds: number): Promise<void> {
    await this.dataSource.transaction(async manager => {
      if (result.messageId) await this.lockProvider(manager, result.messageId);
      const repository = manager.getRepository(Notification);
      const current = await repository.createQueryBuilder('n').setLock('pessimistic_write')
        .where('n.id = :id', { id: item.id }).getOneOrFail();
      // A stale worker may never overwrite a recovered attempt or a provider callback.
      if (current.status !== NotificationStatus.PROCESSING || current.processingToken !== item.processingToken) return;
      const attemptNumber = await manager.getRepository(NotificationAttempt).count({ where: { notificationId: item.id } }) + 1;
      const retry = !result.ok && result.recoverable && attemptNumber <= maxRetries;
      await manager.getRepository(NotificationAttempt).save(manager.getRepository(NotificationAttempt).create({
        notificationId: item.id, attemptNumber,
        status: result.ok ? NotificationAttemptStatus.SENT : retry
          ? NotificationAttemptStatus.RECOVERABLE_FAILURE : NotificationAttemptStatus.DEFINITIVE_FAILURE,
        httpStatus: result.status, sanitizedResponse: result.response,
      }));
      current.status = result.ok ? NotificationStatus.SENT : retry ? NotificationStatus.RETRY : NotificationStatus.FAILED;
      current.providerMessageId = result.messageId;
      current.lastError = result.ok ? null : (result.error ?? 'Error de proveedor').slice(0, 500);
      current.nextAttemptAt = new Date(Date.now() + retryDelaySeconds * 1000);
      current.processedAt = retry ? null : new Date();
      current.processingToken = null;
      current.processingUntil = null;
      await repository.save(current);
      if (result.ok) await this.applyPending(manager, current);
    });
  }

  async recover(timeoutMs: number): Promise<{ sent: number; retried: number; failed: number }> {
    const cutoff = new Date(Date.now() - Math.max(timeoutMs, 10_000));
    const result = { sent: 0, retried: 0, failed: 0 };
    await this.dataSource.transaction(async manager => {
      const repository = manager.getRepository(Notification);
      const items = await repository.createQueryBuilder('n').setLock('pessimistic_write').setOnLocked('skip_locked')
        .where('n.status = :status', { status: NotificationStatus.PROCESSING })
        .andWhere('(n.procesamiento_hasta <= now() OR (n.procesamiento_hasta IS NULL AND n.updated_at <= :cutoff))', { cutoff })
        .take(100).getMany();
      for (const item of items) {
        const attempt = await manager.getRepository(NotificationAttempt).findOne({
          where: { notificationId: item.id }, order: { attemptNumber: 'DESC' },
        });
        // Only legacy workers could persist an attempt separately from the notification.
        const legacy = !item.processingToken;
        if (legacy && attempt?.status === NotificationAttemptStatus.SENT) {
          item.status = NotificationStatus.SENT;
          item.providerMessageId ??= providerMessageId(attempt.sanitizedResponse);
          item.processedAt = attempt.occurredAt;
          item.lastError = null;
          result.sent++;
        } else if (legacy && attempt?.status === NotificationAttemptStatus.RECOVERABLE_FAILURE) {
          item.status = NotificationStatus.RETRY;
          item.nextAttemptAt = new Date();
          item.processedAt = null;
          item.lastError = 'Reintento recuperado del trabajador de mensajería';
          result.retried++;
        } else {
          item.status = NotificationStatus.FAILED;
          item.processedAt = new Date();
          item.lastError = 'Envío interrumpido con resultado indeterminado; revisar antes de reenviar manualmente';
          result.failed++;
        }
        item.processingToken = null;
        item.processingUntil = null;
        await repository.save(item);
      }
    });
    await this.reconcileWebhooks();
    return result;
  }

  async reconcileWebhooks(): Promise<void> {
    const rows: Array<{ messageId: string }> = await this.dataSource.query(`SELECT DISTINCT w.proveedor_mensaje_id AS "messageId"
      FROM notificaciones_webhooks w JOIN notificaciones n ON n.proveedor_mensaje_id = w.proveedor_mensaje_id
      WHERE w.aplicado_at IS NULL LIMIT 100`);
    for (const row of rows) {
      await this.dataSource.transaction(async manager => {
        await this.lockProvider(manager, row.messageId);
        const notification = await manager.getRepository(Notification).createQueryBuilder('n').setLock('pessimistic_write')
          .where('n.providerMessageId = :messageId', row).getOne();
        if (notification) await this.applyPending(manager, notification);
      });
    }
  }
}
