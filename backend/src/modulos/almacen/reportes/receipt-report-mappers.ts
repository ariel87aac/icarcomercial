import { ProductionDelivery } from '../../produccion/entidades/production-delivery.entity';
import { ProductionDeliveryStatus } from '../../produccion/dominio/production.enums';
import { WarehouseReturnOrder } from '../../distribucion/entidades/warehouse-return-order.entity';
import { WarehouseReturnStatus } from '../../distribucion/entidades/distribution.enums';
import { ReceiptReportRecord } from './receipt-report.types';

export function productionReceiptRecord(delivery: ProductionDelivery): ReceiptReportRecord {
  const detail = delivery.consolidatedDetail;
  const received = delivery.status === ProductionDeliveryStatus.ACCEPTED;
  return {
    id: delivery.id, title: `OP-${detail.consolidation.code} · ${detail.productionArea?.name ?? 'Sin área'}`,
    registeredAt: delivery.deliveredAt, registeredBy: delivery.deliveredBy.name,
    received, receivedAt: delivery.receivedAt, receivedBy: delivery.receivedBy?.name ?? null,
    items: [{
      code: detail.product.code, product: detail.product.name,
      presentation: detail.presentation?.description ?? 'Sin presentación',
      unit: detail.presentation?.unit?.abbreviation ?? detail.baseUnit.abbreviation,
      expected: Number(delivery.deliveredQuantity),
      received: received && delivery.receivedQuantity !== null ? Number(delivery.receivedQuantity) : null,
      context: `Área: ${detail.productionArea?.name ?? 'Sin área'}\nEntrega ${delivery.finalDelivery ? 'final' : 'parcial'}`,
    }],
    notes: [
      { label: 'Incidencia de Producción', text: delivery.productionIncident ?? '' },
      { label: 'Observación de Almacén', text: delivery.warehouseObservation ?? '' },
    ].filter(note => note.text.trim()),
  };
}

export function routeReturnRecord(order: WarehouseReturnOrder): ReceiptReportRecord {
  const received = order.status === WarehouseReturnStatus.RECEIVED;
  return {
    id: order.id, title: `RET-${order.code} · ${order.route.code}`,
    registeredAt: order.createdAt, registeredBy: order.createdBy.name,
    received, receivedAt: order.receivedAt, receivedBy: order.receivedBy?.name ?? null,
    items: order.details.map(detail => {
      const presentation = detail.stock.presentation;
      return {
        code: presentation.product.code, product: presentation.product.name,
        presentation: presentation.description, unit: presentation.unit.abbreviation,
        expected: Number(detail.expectedQuantity), received: received ? Number(detail.receivedQuantity) : null,
        context: `Zona: ${order.route.zone.name}\nVehículo: ${order.route.vehicle.plate}`,
      };
    }),
    notes: order.observation?.trim() ? [{ label: 'Observación de Almacén', text: order.observation }] : [],
  };
}
