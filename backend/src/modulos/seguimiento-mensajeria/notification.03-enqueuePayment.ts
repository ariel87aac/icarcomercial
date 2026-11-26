import { persistNotification } from './notification-persistence';
import { CHANNEL_DISABLED_REASON } from './notification-omission';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { notificationResendViews, resendNotification } from './notification-resend';
import { paginate } from '../../compartido/dto/pagination-query.dto';
import { AuthenticatedUser } from '../../compartido/interfaces/authenticated-user.interface';
import { NotificationQueryDto } from './dto/tracking.dto';
import { Notification } from './entidades/notification.entity';
import { NotificationEvent, NotificationStatus } from './entidades/tracking.enums';
import { Payment } from '../ventas-cobranzas/entidades/payment.entity';
import { NotificationServiceProcessNext } from './notification.03-processNext';

export const AUTHORIZED_TEMPLATE_VARIABLES = ['trackingUrl', 'orderReference', 'publicStatus', 'pendingStops', 'estimatedFrom', 'estimatedUntil', 'customerName', 'confirmationUrl', 'productList', 'orderTotal', 'deliveryDate', 'cancellationReason'] as const;

export interface ChannelSettingView {
  id: string;
  provider: string;
  apiUrl: string;
  tokenMasked: string | null;
  tokenConfigured: boolean;
  enabledNumber: string;
  licenseReference: string | null;
  timeoutMs: number;
  maxRetries: number;
  retryDelaySeconds: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
  updatedBy: { id: string; name: string };
}

export abstract class NotificationServiceParte03 extends NotificationServiceProcessNext {
  async enqueuePayment(payment: Payment, version: number): Promise<Notification | null> {
    if (!(await this.eventEnabled(NotificationEvent.PAYMENT_RECEIVED))) return null;
    const omissionReason = await this.channelSendingEnabled() ? null : CHANNEL_DISABLED_REASON;
    const order = payment.applications.find((application) => application.sale?.order)?.sale.order;
    if (!order) throw new BadRequestException('El cobro confirmado no tiene un pedido relacionado');
    const template = (await this.ensureSystemTemplate(NotificationEvent.PAYMENT_RECEIVED, payment.confirmedById ?? payment.registeredById)).template;
    const recipient = this.normalizeRecipient(payment.customer.whatsapp || payment.customer.phone, payment.customer.countryCode);
    if (!recipient) return null;
    const key = `${payment.id}:${NotificationEvent.PAYMENT_RECEIVED}:${version}`;
    const existing = await this.notifications.findOne({
      where: { idempotencyKey: key },
    });
    if (existing) return existing;
    const renderedBody = this.render(template, {
      trackingUrl: '',
      orderReference: order.code,
      publicStatus: '',
      pendingStops: '',
      estimatedFrom: '',
      estimatedUntil: '',
      customerName: payment.customer.businessName,
    });
    return persistNotification(this.dataSource, {
          orderId: order.id,
          paymentCode: payment.code,
          customerId: payment.customerId,
          linkId: null,
          templateId: template.id,
          resentFromId: null,
          recipient,
          event: NotificationEvent.PAYMENT_RECEIVED,
          renderedBody,
          idempotencyKey: key,
          eventVersion: version,
          status: omissionReason ? NotificationStatus.OMITTED : NotificationStatus.PENDING,
          omissionReason,
          scheduledAt: new Date(),
          nextAttemptAt: new Date(),
          processedAt: omissionReason ? new Date() : null,
          providerMessageId: null,
          lastError: null,
    });
  }

  async findAll(query: NotificationQueryDto) {
    const builder = this.notifications
      .createQueryBuilder('notification')
      .leftJoinAndSelect('notification.order', 'orders')
      .leftJoinAndSelect('notification.customer', 'customer')
      .leftJoinAndSelect('notification.template', 'template')
      .leftJoinAndSelect('notification.resentFrom', 'resentFrom')
      .orderBy('notification.createdAt', 'DESC')
      .addOrderBy('notification.id', 'DESC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit);
    if (query.from) builder.andWhere('notification.createdAt >= :from', { from: query.from });
    if (query.to) builder.andWhere('notification.createdAt <= :to', { to: query.to });
    if (query.event) builder.andWhere('notification.event = :event', { event: query.event });
    if (query.status)
      builder.andWhere('notification.status = :status', {
        status: query.status,
      });
    if (query.customerId)
      builder.andWhere('notification.customerId = :customerId', {
        customerId: query.customerId,
      });
    if (query.orderId)
      builder.andWhere('notification.orderId = :orderId', {
        orderId: query.orderId,
      });
    const [items, total] = await builder.getManyAndCount();
    return paginate(await notificationResendViews(items, this.dataSource, await this.channelSendingEnabled()), total, query.page, query.limit);
  }

  async findOne(id: string): Promise<Notification> {
    const item = await this.notifications.findOne({
      where: { id },
      relations: {
        order: true,
        customer: true,
        template: true,
        resentFrom: true,
        attempts: true,
      },
    });
    if (!item) throw new NotFoundException('Notificación no encontrada');
    item.attempts.sort((a, b) => a.attemptNumber - b.attemptNumber);
    return (await notificationResendViews([item], this.dataSource, await this.channelSendingEnabled()))[0];
  }

  async resend(id: string, actor: AuthenticatedUser): Promise<Notification> {
    const resendId = await resendNotification(this.dataSource, id, actor);
    return this.findOne(resendId);
  }
}
