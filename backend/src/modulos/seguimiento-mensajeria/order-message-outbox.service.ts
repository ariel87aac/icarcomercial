import { CHANNEL_DISABLED_REASON } from './notification-omission';
import { Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { Order } from '../pedidos/entidades/order.entity';
import { ChannelTokenCipherService } from './channel-token-cipher.service';
import { NotificationEvent } from './entidades/tracking.enums';

export type OrderMessageEvent = NotificationEvent.ORDER_RECEIVED
  | NotificationEvent.ORDER_CONFIRMED | NotificationEvent.ORDER_CANCELED;

@Injectable()
export class OrderMessageOutboxService {
  constructor(private readonly cipher: ChannelTokenCipherService) {}

  async record(manager: EntityManager, orderId: string, event: OrderMessageEvent,
    actorId: string, confirmationUrl?: string, transitionKey = 'lifecycle'): Promise<void> {
    // This share lock serializes recording with disabling the channel.
    const channels = await manager.query('SELECT id FROM configuraciones_canal WHERE activa FOR SHARE');
    const omissionReason = channels.length ? null : CHANNEL_DISABLED_REASON;
    const settings = await manager.query('SELECT habilitado FROM notificaciones_eventos_configuracion WHERE evento = $1', [event]);
    if (settings[0]?.habilitado === false) return;
    const order = await manager.getRepository(Order).findOneOrFail({
      where: { id: orderId }, relations: { customer: true, details: true },
    });
    const snapshot = {
      id: order.id, code: order.code, customerId: order.customerId, createdById: order.createdById,
      status: order.status, total: order.total, requestedDate: order.requestedDate,
      cancellationReason: order.cancellationReason,
      customer: { businessName: order.customer.businessName, whatsapp: order.customer.whatsapp,
        phone: order.customer.phone, countryCode: order.customer.countryCode },
      details: order.details.map(detail => ({
        productDescriptionSnapshot: detail.productDescriptionSnapshot,
        presentationDescriptionSnapshot: detail.presentationDescriptionSnapshot,
        requestedQuantity: detail.requestedQuantity, unitAbbreviationSnapshot: detail.unitAbbreviationSnapshot,
      })),
    };
    await manager.query(`INSERT INTO pedidos_mensajes_salida
      (pedido_id, evento, clave_transicion, creado_por, pedido_snapshot, confirmacion_url_cifrada, motivo_omision)
      VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT DO NOTHING`,
    [orderId, event, transitionKey, actorId, snapshot, confirmationUrl ? this.cipher.encrypt(confirmationUrl) : null, omissionReason]);
  }
}
