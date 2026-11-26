import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Order } from '../pedidos/entidades/order.entity';
import { OrderMessagingPort, OrderMessageVariables } from '../pedidos/aplicacion/puertos/order-messaging.port';
import { ChannelTokenCipherService } from './channel-token-cipher.service';
import { OrderMessageEvent } from './order-message-outbox.service';
import { NotificationService } from './notification.service';
import { TrackingService } from './tracking.service';

interface PendingOrderMessage {
  id: string;
  evento: OrderMessageEvent;
  clave_transicion: string;
  pedido_snapshot: Order;
  confirmacion_url_cifrada: string | null;
  ocurrido_at: Date;
  motivo_omision: string | null;
}

@Injectable()
export class OrderMessagePublisherService extends OrderMessagingPort {
  private readonly logger = new Logger(OrderMessagePublisherService.name);

  constructor(private readonly dataSource: DataSource, private readonly notifications: NotificationService,
    private readonly tracking: TrackingService, private readonly cipher: ChannelTokenCipherService) { super(); }

  async safeEnqueueOrderLifecycle(order: Order, _event: OrderMessageEvent, _actorId: string,
    _variables: OrderMessageVariables, _transitionKey?: string): Promise<void> {
    // The committed snapshot is authoritative, including its preference at transition time.
    await this.flushPending(order.id);
  }

  async flushPending(orderId?: string): Promise<void> {
    const rows: PendingOrderMessage[] = await this.dataSource.query(`SELECT * FROM pedidos_mensajes_salida
      WHERE procesado_at IS NULL AND proximo_intento_at <= now()
      AND ($1::uuid IS NULL OR pedido_id = $1) ORDER BY ocurrido_at, id LIMIT 100`, [orderId ?? null]);
    for (const row of rows) {
      try {
        const order = row.pedido_snapshot;
        const trackingUrl = await this.tracking.ensureOrderLink(order);
        const notification = await this.notifications.enqueue(order, null, row.evento, 1, {
          customerName: order.customer.businessName, orderReference: order.code,
          orderTotal: order.total, deliveryDate: order.requestedDate, publicStatus: order.status,
          cancellationReason: order.cancellationReason ?? '', trackingUrl,
          confirmationUrl: row.confirmacion_url_cifrada ? this.cipher.decrypt(row.confirmacion_url_cifrada) : '',
          productList: order.details.map(detail =>
            `- ${detail.productDescriptionSnapshot} · ${detail.presentationDescriptionSnapshot}: ${Number(detail.requestedQuantity)} ${detail.unitAbbreviationSnapshot}`,
          ).join('\n'),
        }, row.clave_transicion, row.ocurrido_at, row.motivo_omision);
        await this.dataSource.query(`UPDATE pedidos_mensajes_salida SET procesado_at = now(),
          intentos = intentos + 1, ultimo_error = $2, confirmacion_url_cifrada = NULL
          WHERE id = $1 AND procesado_at IS NULL`,
        [row.id, notification ? null : 'Omitido: evento/canal deshabilitado o destinatario inválido']);
      } catch {
        await this.dataSource.query(`UPDATE pedidos_mensajes_salida SET intentos = intentos + 1,
          proximo_intento_at = now() + interval '30 seconds',
          ultimo_error = 'No fue posible encolar el aviso; se reintentará automáticamente'
          WHERE id = $1 AND procesado_at IS NULL`, [row.id]);
        this.logger.warn(`Aviso de pedido pendiente de recuperación: ${row.id}`);
      }
    }
  }
}
