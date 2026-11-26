import { EntityManager, In } from 'typeorm';
import { Notification } from './entidades/notification.entity';
import { NotificationStatus } from './entidades/tracking.enums';

export const CHANNEL_DISABLED_REASON = 'Envío omitido porque el canal está deshabilitado';

export async function omitPendingNotifications(manager: EntityManager): Promise<number> {
  // Preserve unrendered events for publication into history, never into the sending queue.
  await manager.query(`UPDATE pedidos_mensajes_salida SET motivo_omision = $1
    WHERE procesado_at IS NULL AND motivo_omision IS NULL`, [CHANNEL_DISABLED_REASON]);
  await manager.query(`UPDATE actualizaciones_seguimiento SET motivo_omision_notificacion = $1
    WHERE NOT notificacion_procesada AND motivo_omision_notificacion IS NULL`, [CHANNEL_DISABLED_REASON]);
  const result = await manager.getRepository(Notification).update(
    { status: In([NotificationStatus.PENDING, NotificationStatus.RETRY]) },
    { status: NotificationStatus.OMITTED, processedAt: new Date(), omissionReason: CHANNEL_DISABLED_REASON, lastError: null },
  );
  return result.affected ?? 0;
}
