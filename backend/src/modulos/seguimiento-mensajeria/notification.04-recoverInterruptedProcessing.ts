import { Brackets } from 'typeorm';
import { Order } from '../pedidos/entidades/order.entity';
import { WebhookDto } from './dto/tracking.dto';
import { EstimationSetting } from './entidades/estimation-setting.entity';
import { NotificationTemplate } from './entidades/notification-template.entity';
import { NotificationEvent } from './entidades/tracking.enums';
import { NotificationServiceParte05 } from './notification.05-ensureSystemTemplate';

export const AUTHORIZED_TEMPLATE_VARIABLES = [
  'trackingUrl',
  'orderReference',
  'publicStatus',
  'pendingStops',
  'estimatedFrom',
  'estimatedUntil',
  'customerName',
  'confirmationUrl',
  'productList',
  'orderTotal',
  'deliveryDate',
  'cancellationReason',
] as const;

type TemplateVariables = Partial<Record<(typeof AUTHORIZED_TEMPLATE_VARIABLES)[number], string>>;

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

export abstract class NotificationServiceParte04 extends NotificationServiceParte05 {
  async recoverInterruptedProcessing(timeoutMs = 60_000): Promise<{ sent: number; retried: number; failed: number }> {
    return this.delivery.recover(timeoutMs);
  }

  async webhook(dto: WebhookDto, authorization: string | undefined): Promise<{ accepted: true; duplicate: boolean }> {
    this.assertWebhookAuthorization(authorization);
    const result = await this.delivery.webhook(dto);
    await this.audit.record({ module: 'notifications', action: 'PROCESAR_WEBHOOK',
      entity: 'notificaciones_webhooks', entityId: dto.eventId, result: 'EXITOSO',
      metadata: { providerMessageId: dto.messageId, status: dto.status, duplicate: result.duplicate } });
    return result;
  }

  async activeSetting(zoneId: string | null): Promise<EstimationSetting | null> {
      const builder = this.settings.createQueryBuilder('setting')
        .where('setting.validFrom <= now()')
        .andWhere('(setting.validUntil IS NULL OR setting.validUntil > now())')
        .andWhere(new Brackets((where) => {
          if (zoneId) where.where('setting.zoneId = :zoneId', { zoneId }).orWhere('setting.zoneId IS NULL');
          else where.where('setting.zoneId IS NULL');
        }))
        .orderBy('CASE WHEN setting.zoneId IS NULL THEN 1 ELSE 0 END', 'ASC')
        .addOrderBy('setting.validFrom', 'DESC');
      return builder.getOne();
    }

  protected render(template: NotificationTemplate, variables: TemplateVariables): string {
      let body = template.body;
      for (const variable of template.allowedVariables) {
        body = body.replace(new RegExp(`{{\\s*${variable}\\s*}}`, 'g'), variables[variable as keyof TemplateVariables] ?? '');
      }
      return body;
    }

  protected renderLifecycleRequirements(
      body: string,
      template: NotificationTemplate,
      event: NotificationEvent,
      variables: TemplateVariables,
    ): string {
      const additions: string[] = [];
      if (variables.trackingUrl && !body.includes(variables.trackingUrl)) additions.push(`Seguimiento de tu pedido: ${variables.trackingUrl}`);
      if (event === NotificationEvent.DELIVERED) additions.push('Si no estás conforme, puedes solicitar una modificación o cambio de productos desde el enlace de seguimiento.');
      if (
        [NotificationEvent.ORDER_DRAFT, NotificationEvent.ORDER_RECEIVED, NotificationEvent.ORDER_CONFIRMED].includes(event)
        && variables.productList
        && !template.allowedVariables.includes('productList')
      ) {
        additions.push(`${event === NotificationEvent.ORDER_CONFIRMED ? 'Productos confirmados' : 'Productos'}:\n${variables.productList}`);
      }
      if (
        [NotificationEvent.ORDER_DRAFT, NotificationEvent.ORDER_RECEIVED].includes(event)
        && variables.confirmationUrl
        && !body.includes(variables.confirmationUrl)
      ) {
        additions.push(`Aprueba tu pedido aquí: ${variables.confirmationUrl}`);
      }
      if (
        event === NotificationEvent.ORDER_CANCELED
        && variables.cancellationReason
        && !template.allowedVariables.includes('cancellationReason')
      ) {
        additions.push(`Motivo: ${variables.cancellationReason}`);
      }
      return additions.length ? `${body.trim()}\n\n${additions.join('\n\n')}` : body;
    }

  protected completeVariables(order: Order, variables: Partial<TemplateVariables>): TemplateVariables {
      return {
        trackingUrl: '',
        orderReference: order.code,
        publicStatus: order.status,
        pendingStops: '',
        estimatedFrom: '',
        estimatedUntil: '',
        customerName: order.customer.businessName,
        confirmationUrl: '',
        productList: '',
        orderTotal: order.total,
        deliveryDate: order.requestedDate,
        cancellationReason: order.cancellationReason ?? '',
        ...variables,
      };
    }

  protected async lifecycleTemplate(
      event: NotificationEvent.ORDER_DRAFT | NotificationEvent.ORDER_RECEIVED | NotificationEvent.ORDER_CONFIRMED | NotificationEvent.ORDER_CANCELED,
      createdById: string,
    ): Promise<NotificationTemplate> {
      return (await this.ensureSystemTemplate(event, createdById)).template;
    }
}
