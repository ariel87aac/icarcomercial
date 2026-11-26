import { describe, expect, it } from 'vitest';
import { ProductionDelivery } from '../../produccion/entidades/production-delivery.entity';
import { ProductionDeliveryStatus } from '../../produccion/dominio/production.enums';
import { WarehouseReturnOrder } from '../../distribucion/entidades/warehouse-return-order.entity';
import { WarehouseReturnStatus } from '../../distribucion/entidades/distribution.enums';
import { productionReceiptRecord, routeReturnRecord } from './receipt-report-mappers';
import { buildReceiptReportOptions } from './receipt-report-options';
import { validateReceiptRange } from './receipt-report.dto';
import { ReceiptReport, ReceiptReportRecord } from './receipt-report.types';

function delivery(status: ProductionDeliveryStatus, receivedQuantity: string | null) {
  return Object.assign(new ProductionDelivery(), {
    id: 'delivery-1', status, deliveredQuantity: '5.125678', receivedQuantity,
    deliveredAt: new Date('2026-11-26T03:59:59Z'), deliveredBy: { name: 'Producción' },
    receivedAt: null, receivedBy: null, finalDelivery: true,
    productionIncident: null, warehouseObservation: 'Diferencia verificada',
    consolidatedDetail: { consolidation: { code: 15 }, product: { code: 101, name: 'Chorizo' },
      productionArea: null, presentation: null, baseUnit: { abbreviation: 'KG' } },
  });
}

function returned(status: WarehouseReturnStatus) {
  const detail = { expectedQuantity: '4.5', receivedQuantity: '0.000', stock: {
    presentation: { product: { code: 102, name: 'Jamón' }, description: 'Bolsa', unit: { abbreviation: 'KG' } },
  } };
  return Object.assign(new WarehouseReturnOrder(), {
    id: 'return-1', code: 12, status, createdAt: new Date('2026-11-26T12:00:00Z'), createdBy: { name: 'Reparto' },
    receivedAt: null, receivedBy: null, observation: 'Retorno verificado',
    route: { code: 'RUT-12', zone: { name: 'Centro' }, vehicle: { plate: '123-ABC' } }, details: [detail, detail],
  });
}

function report(records: ReceiptReportRecord[], kind: ReceiptReport['kind'] = 'production'): ReceiptReport {
  return { kind, from: '2026-11-01', to: '2026-11-26', records, generatedAt: new Date(), generatedBy: 'Prueba' };
}

describe('reportes de recepciones de Almacén', () => {
  it('acepta un día completo y fechas bisiestas, pero rechaza rangos invertidos o fechas imposibles', () => {
    expect(() => validateReceiptRange({ from: '2024-02-29', to: '2024-02-29' })).not.toThrow();
    for (const query of [
      { from: '2026-02-29', to: '2026-03-01' }, { from: '2026-11-27', to: '2026-11-26' },
      { from: '', to: '2026-11-26' }, { from: '2026-11-01T00:00:00Z', to: '2026-11-26' },
    ]) expect(() => validateReceiptRange(query)).toThrow();
  });

  it('distingue una entrega pendiente de una recepción efectiva de cero y conserva la unidad base', () => {
    const pending = productionReceiptRecord(delivery(ProductionDeliveryStatus.PENDING, null));
    const accepted = productionReceiptRecord(delivery(ProductionDeliveryStatus.ACCEPTED, '0'));
    expect(pending.items[0]).toMatchObject({ unit: 'KG', received: null });
    expect(accepted.items[0].received).toBe(0);
    const options = buildReceiptReportOptions(report([pending, accepted]), '');
    expect(options.groups[0].rows[0].values.received).toBe('—');
    expect(options.groups[0].rows[0].values.difference).toBe('—');
    expect(options.groups[1].rows[0].values.difference).toEqual({ display: '-5,125678', excel: -5.125678 });
    expect(options.groups[0].rows[0].values.record).toContain('25/11/26');
    expect(options.groups[0].rows[1].values.product).toBe('Diferencia verificada');
  });

  it('no interpreta el cero inicial de un retorno pendiente como cantidad recibida', () => {
    const pending = routeReturnRecord(returned(WarehouseReturnStatus.PENDING));
    const received = routeReturnRecord(returned(WarehouseReturnStatus.RECEIVED));
    expect(pending.items.every(item => item.received === null)).toBe(true);
    expect(received.items.every(item => item.received === 0)).toBe(true);
    const options = buildReceiptReportOptions(report([pending, received], 'returns'), '');
    expect(options.metrics.map(metric => metric.value)).toEqual([2, 1, 1]);
    expect(options.groups[0].rows[0].values.product).toContain('Vehículo: 123-ABC');
    expect(options.groups[1].rows[0].values.difference).toMatchObject({ excel: -4.5 });
  });

  it('conserva cantidades y observaciones largas sin agregar recepciones inventadas', () => {
    const entry = productionReceiptRecord(delivery(ProductionDeliveryStatus.ACCEPTED, '5.125679'));
    entry.notes = [{ label: 'Observación', text: 'Verificación '.repeat(75) }];
    const options = buildReceiptReportOptions(report([entry]), '');
    expect(options.groups[0].rows[0].values.difference).toMatchObject({ excel: 0.000001 });
    expect(options.groups[0].rows[0].values.record).toContain('Recepción: Sin registro');
    expect(options.groups[0].rows[1].values.product).toBe(entry.notes[0].text);
  });

  it('genera ambos modelos sin resultados y conserva más de cien registros', () => {
    for (const kind of ['production', 'returns'] as const) {
      const empty = buildReceiptReportOptions(report([], kind), '');
      expect(empty.groups).toEqual([]);
      expect(empty.metrics.every(metric => metric.value === 0)).toBe(true);
    }
    const records = Array.from({ length: 125 }, () => productionReceiptRecord(delivery(ProductionDeliveryStatus.PENDING, null)));
    expect(buildReceiptReportOptions(report(records), '').groups).toHaveLength(125);
  });
});
