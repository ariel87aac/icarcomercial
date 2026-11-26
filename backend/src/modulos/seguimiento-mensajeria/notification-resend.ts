import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { AuthenticatedUser } from '../../compartido/interfaces/authenticated-user.interface';
import { AuditEvent } from '../seguridad/auditoria/entidades/audit-event.entity';
import { Notification } from './entidades/notification.entity';
import { NotificationStatus } from './entidades/tracking.enums';

export function resendBlockReason(item: Notification, enabled: boolean, hasResend: boolean): string | null {
  if (![NotificationStatus.OMITTED, NotificationStatus.FAILED].includes(item.status)) {
    return 'Solo se pueden reenviar mensajes omitidos o fallidos';
  }
  if (hasResend) return 'Este mensaje ya tiene un reenvío; consulte su registro más reciente';
  if (!enabled) return 'El envío está deshabilitado; habilite el canal antes de reenviar';
  if (!/^\d{8,15}$/.test(item.recipient)) return 'El destinatario no es válido';
  return null;
}

export async function notificationResendViews(items: Notification[], dataSource: DataSource, enabled: boolean) {
  if (!items.length) return [];
  const children: Array<{ reenvio_de_id: string }> = await dataSource.query(
    'SELECT DISTINCT reenvio_de_id FROM notificaciones WHERE reenvio_de_id = ANY($1::uuid[])', [items.map(item => item.id)],
  );
  const resent = new Set(children.map(item => item.reenvio_de_id));
  return items.map(item => {
    const reason = resendBlockReason(item, enabled, resent.has(item.id));
    return Object.assign(item, { canResend: reason === null, resendBlockReason: reason });
  });
}

export async function resendNotification(dataSource: DataSource, id: string, actor: AuthenticatedUser): Promise<string> {
  return dataSource.transaction(async manager => {
    // Same lock order as disabling: channel first, notification second.
    const channels = await manager.query('SELECT id FROM configuraciones_canal WHERE activa FOR SHARE');
    if (!channels.length) throw new BadRequestException('El envío de mensajes está deshabilitado');
    const repository = manager.getRepository(Notification);
    const original = await repository.findOne({ where: { id }, lock: { mode: 'pessimistic_write' } });
    if (!original) throw new NotFoundException('Notificación no encontrada');
    const hasResend = await repository.existsBy({ resentFromId: id });
    const reason = resendBlockReason(original, true, hasResend);
    if (reason) throw new ConflictException(reason);
    const item = await repository.save(repository.create({
      orderId: original.orderId, paymentCode: original.paymentCode, customerId: original.customerId,
      linkId: original.linkId, templateId: original.templateId, resentFromId: original.id,
      recipient: original.recipient, event: original.event, renderedBody: original.renderedBody,
      idempotencyKey: `${original.orderId}:${original.event}:resend:${randomUUID()}`,
      eventVersion: original.eventVersion, status: NotificationStatus.PENDING,
      scheduledAt: new Date(), nextAttemptAt: new Date(), processedAt: null,
      providerMessageId: null, lastError: null, omissionReason: null,
    }));
    const audit = manager.getRepository(AuditEvent);
    await audit.save(audit.create({ userId: actor.id, module: 'notifications', action: 'REENVIAR_NOTIFICACION',
      entity: 'notificaciones', entityId: item.id, result: 'EXITOSO',
      metadata: { previousNotificationId: original.id, orderId: original.orderId, event: original.event } }));
    return item.id;
  });
}
