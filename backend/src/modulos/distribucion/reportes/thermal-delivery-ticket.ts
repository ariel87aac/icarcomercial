import { Sale } from '../../ventas-cobranzas/entidades/sale.entity';
import { DistributionDeliveryType, VisitResultType } from '../entidades/distribution.enums';
import { RouteDelivery } from '../entidades/route-delivery.entity';

import { ThermalDeliveryTicketModel } from '../../../compartido/reportes/icar-thermal-ticket';
export { createThermalDeliveryTicketPdf } from '../../../compartido/reportes/icar-thermal-ticket';
export type { ThermalDeliveryTicketModel, ThermalDeliveryTicketItem } from '../../../compartido/reportes/icar-thermal-ticket';

export interface ThermalDeliveryTicketContext {
  delivery: RouteDelivery;
  sale: Sale | null;
  generatedBy: string;
  generatedAt: Date;
}

export function buildThermalDeliveryTicket(context: ThermalDeliveryTicketContext): ThermalDeliveryTicketModel {
  const { delivery, sale } = context;
  const resultByDetail = new Map((delivery.result?.details ?? []).map((item) => [item.preparationDetailId, item]));
  const items = delivery.preparation.details.map((detail) => {
    const result = resultByDetail.get(detail.id);
    const delivered = result ? Number(result.deliveredQuantity) : Number(detail.preparedQuantity);
    const unitPrice = Number(detail.orderDetail.unitPrice);
    return {
      code: String(detail.orderDetail.presentation.product?.code ?? '—'),
      description: detail.orderDetail.productDescriptionSnapshot,
      presentation: detail.orderDetail.presentationDescriptionSnapshot,
      unit: detail.orderDetail.unitAbbreviationSnapshot,
      prepared: Number(detail.preparedQuantity),
      delivered,
      returned: Number(result?.returnedQuantity ?? 0),
      unitPrice,
      subtotal: delivered * unitPrice,
    };
  });
  const customer = delivery.order.customer;
  const principal = delivery.route?.responsibles?.find((item) => item.isPrincipal)?.user.name;
  return {
    title: ticketTitle(delivery),
    orderCode: delivery.order.code,
    route: delivery.route?.code ?? 'ENTREGA EN FÁBRICA',
    deliveryMode: delivery.deliveryType === DistributionDeliveryType.FACTORY ? 'FÁBRICA' : 'REPARTO',
    customer: delivery.order.customerNameSnapshot || customer.businessName,
    taxId: customer.taxId || 'No registrado',
    phone: customer.phone,
    address: delivery.deliveryType === DistributionDeliveryType.FACTORY ? 'Entrega directa en planta ICAR' : delivery.address.address,
    zone: delivery.address.zone?.name || delivery.order.zoneSnapshot || 'Sin zona',
    requestedDate: date(delivery.order.requestedDate),
    paymentCondition: `${customer.paymentCondition}${customer.paymentCondition === 'CREDITO' ? ` - ${customer.creditDays} días` : ''}`,
    result: resultLabel(delivery.result?.result),
    observation: delivery.result?.observation || 'Sin observaciones',
    responsible: delivery.result?.user?.name || principal || context.generatedBy,
    saleCode: sale ? String(sale.code) : 'Pendiente de entrega',
    dueDate: sale ? date(sale.dueDate) : '—',
    items,
    total: items.reduce((sum, item) => sum + item.subtotal, 0),
    generatedBy: context.generatedBy,
    generatedAt: context.generatedAt,
  };
}

function ticketTitle(delivery: RouteDelivery): string {
  if (!delivery.result) return 'NOTA PREVIA DE ENTREGA';
  if (delivery.result.result === VisitResultType.DELIVERED) return 'COMPROBANTE DE ENTREGA';
  if (delivery.result.result === VisitResultType.PARTIAL) return 'COMPROBANTE DE ENTREGA PARCIAL';
  return 'CONSTANCIA DE PEDIDO NO ENTREGADO';
}

function resultLabel(result?: VisitResultType): string {
  if (!result) return 'PENDIENTE DE ENTREGA';
  return result.replaceAll('_', ' ');
}

function date(value: string): string { const [year, month, day] = value.slice(0, 10).split('-'); return day && month && year ? `${day}/${month}/${year}` : value; }
