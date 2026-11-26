import { describe, expect, it, vi } from 'vitest';
import { DataSource } from 'typeorm';
import { AuthenticatedUser } from '../../../compartido/interfaces/authenticated-user.interface';
import { AuditService } from '../../seguridad/auditoria/audit.service';
import { DistributionRoute } from '../entidades/distribution-route.entity';
import { DistributionRouteStatus, VisitResultType } from '../entidades/distribution.enums';
import { RouteDelivery } from '../entidades/route-delivery.entity';
import { buildRouteDeliveryReport } from './route-delivery-report';
import { RouteDeliveryReportService } from './route-delivery-report.service';

function delivery(position: number, result?: VisitResultType): RouteDelivery {
  return Object.assign(new RouteDelivery(), {
    position, order: { code: `PED-${position}`, customerNameSnapshot: 'Cliente histórico',
      addressSnapshot: 'Domicilio histórico', customer: { businessName: 'Cliente actual' } },
    address: { address: 'Domicilio actual' },
    preparation: { details: [{ id: 'detail', preparedQuantity: '10.125', orderDetail: {
      productDescriptionSnapshot: 'Producto histórico', presentationDescriptionSnapshot: 'Bolsa', unitAbbreviationSnapshot: 'KG',
    } }] },
    result: result ? { result, occurredAt: new Date('2026-11-26T03:59:59Z'), user: { name: 'Repartidor' },
      observation: 'Cliente acepta una cantidad menor', details: [{ preparationDetailId: 'detail',
        deliveredQuantity: '8.125', returnedQuantity: '2', acceptedReturnQuantity: '0', returnAcceptedAt: null }] } : null,
  });
}

function route(deliveries: RouteDelivery[] = []): DistributionRoute {
  return Object.assign(new DistributionRoute(), {
    id: 'route-1', code: 'RUT-1', date: '2026-11-26', status: DistributionRouteStatus.IN_DELIVERY,
    zone: { name: 'Centro' }, vehicle: { plate: 'PRUEBA' }, responsibles: [{ userId: 'assigned', user: { name: 'Repartidor' } }],
    deliveries, departedAt: new Date('2026-11-26T11:00:00Z'), finishedAt: null, settledAt: null,
  });
}

function options(value: DistributionRoute) {
  return buildRouteDeliveryReport({ route: value, generatedBy: 'Prueba', generatedAt: new Date(), logoPath: '' });
}

describe('reporte de reparto por ruta', () => {
  it('muestra una fila por pedido en orden de visita, con hora real y estado', () => {
    const first = delivery(1, VisitResultType.DELIVERED);
    first.result!.occurredAt = new Date('2026-11-26T13:15:30Z');
    const report = options(route([delivery(2, VisitResultType.PARTIAL), first, delivery(3, VisitResultType.NOT_DELIVERED)]));
    expect(report.pdfLayout).toBe('portrait');
    expect(report.groups).toHaveLength(1);
    expect(report.groups[0].rows.map(row => row.values)).toEqual([
      { order: 'PED-1', time: '09:15:30', status: 'Completo' },
      { order: 'PED-2', time: '23:59:59 (25/11/2026)', status: 'Parcial' },
      { order: 'PED-3', time: '23:59:59 (25/11/2026)', status: 'No entregado' },
    ]);
  });

  it('distingue un pedido pendiente de una visita sin entrega, sin inventar horas', () => {
    const report = options(route([delivery(1), delivery(2, VisitResultType.NOT_DELIVERED)]));
    expect(report.groups[0].rows[0].values).toEqual({ order: 'PED-1', time: '—', status: 'Pendiente' });
    expect(report.groups[0].rows[1].values.status).toBe('No entregado');
  });

  it('conserva todos los pedidos y omite productos, clientes, cantidades y observaciones extensas', () => {
    expect(options(route()).groups).toEqual([]);
    const value = route(Array.from({ length: 120 }, (_, index) => delivery(index + 1, VisitResultType.DELIVERED)));
    value.observation = 'Observación extensa '.repeat(25);
    const report = options(value);
    expect(report.groups[0].rows).toHaveLength(120);
    expect(report.groups[0].rows.at(-1)?.values.order).toBe('PED-120');
    const text = JSON.stringify(report);
    for (const omitted of ['Cliente histórico', 'Producto histórico', 'Observación extensa', '10.125', 'Cliente acepta']) {
      expect(text).not.toContain(omitted);
    }
  });
});

describe('autorización y exportación del reporte de reparto', () => {
  function setup(value: DistributionRoute | null) {
    const findRoute = vi.fn().mockResolvedValue(value);
    const record = vi.fn().mockResolvedValue(undefined);
    const dataSource = { getRepository: () => ({ findOne: findRoute }) };
    const service = new RouteDeliveryReportService(dataSource as unknown as DataSource, { record } as unknown as AuditService);
    return { service, findRoute, record };
  }
  const actor = (id: string, permissions = ['distribution.routes.assigned.read']) => ({
    id, permissions, roles: [], name: 'Prueba',
  } as unknown as AuthenticatedUser);

  it('rechaza usuarios sin permisos y repartidores ajenos sin generar ni auditar un PDF', async () => {
    const { service, findRoute, record } = setup(route());
    await expect(service.export('route-1', actor('other', []))).rejects.toThrow('No cuenta con permisos');
    expect(findRoute).not.toHaveBeenCalled();
    await expect(service.export('route-1', actor('other'))).rejects.toThrow('no está asignada');
    expect(record).not.toHaveBeenCalled();
  });

  it('permite reimprimir una ruta liquidada al asignado y al lector global; solo registra la exportación', async () => {
    const value = route([delivery(1, VisitResultType.DELIVERED)]);
    value.status = DistributionRouteStatus.SETTLED;
    const original = JSON.stringify(value);
    const { service, record } = setup(value);
    for (const user of [actor('assigned'), actor('other', ['distribution.routes.read'])]) {
      const file = await service.export('route-1', user);
      expect(file.content.subarray(0, 5).toString()).toBe('%PDF-');
      expect(file.filename).toBe('icar-reparto-rut-1.pdf');
    }
    expect(JSON.stringify(value)).toBe(original);
    expect(record).toHaveBeenCalledTimes(2);
    expect(record.mock.calls[0][0].action).toBe('EXPORTAR_REPORTE_REPARTO');
  });

  it('informa una ruta inexistente', async () => {
    await expect(setup(null).service.export('missing', actor('assigned'))).rejects.toThrow('Ruta no encontrada');
  });
});
