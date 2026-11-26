import { IcarReportOptions } from '../../../compartido/reportes/icar-report.types';
import { DistributionRoute } from '../entidades/distribution-route.entity';
import { DistributionRouteStatus, VisitResultType } from '../entidades/distribution.enums';

export interface RouteDeliveryReportContext {
  route: DistributionRoute;
  generatedBy: string;
  generatedAt: Date;
  logoPath: string;
}

export function buildRouteDeliveryReport(context: RouteDeliveryReportContext): IcarReportOptions {
  const { route } = context;
  const deliveries = [...route.deliveries].sort((a, b) =>
    (a.position ?? Number.MAX_SAFE_INTEGER) - (b.position ?? Number.MAX_SAFE_INTEGER)
    || a.order.code.localeCompare(b.order.code));
  return {
    title: 'Reporte de reparto', code: route.code, pdfLayout: 'portrait', pdfTableFontSize: 10,
    maxPdfRowHeight: 48, periodLabel: calendarDate(route.date), contextLabel: 'Estado',
    filterLabel: route.status === DistributionRouteStatus.SETTLED ? 'LIQUIDADA' : `${route.status.replaceAll('_', ' ')} · PRELIMINAR`,
    groupLabel: 'Visitas', emptyMessage: 'Esta ruta no tiene pedidos asignados.',
    generatedBy: context.generatedBy, generatedAt: context.generatedAt, logoPath: context.logoPath,
    metrics: [],
    columns: [
      { key: 'order', label: 'N.º de pedido', width: 190 },
      { key: 'time', label: 'Hora de visita', width: 190 },
      { key: 'status', label: 'Estado', width: 168 },
    ],
    groups: deliveries.length ? [{
      title: 'Hora de Bolivia (UTC-4)',
      rows: deliveries.map(delivery => ({ values: {
        order: delivery.order.code,
        time: visitTime(delivery.result?.occurredAt, route.date),
        status: resultLabel(delivery.result?.result),
      } })),
    }] : [],
  };
}

function resultLabel(result?: VisitResultType): string {
  if (result === VisitResultType.DELIVERED) return 'Completo';
  if (result === VisitResultType.PARTIAL) return 'Parcial';
  if (result === VisitResultType.NOT_DELIVERED) return 'No entregado';
  return result ? 'Otro' : 'Pendiente';
}

function visitTime(value: Date | null | undefined, routeDate: string): string {
  if (!value) return '—';
  const date = new Date(value);
  const time = new Intl.DateTimeFormat('es-BO', {
    timeZone: 'America/La_Paz', timeStyle: 'medium', hourCycle: 'h23',
  }).format(date);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/La_Paz', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const part = (type: string) => parts.find(item => item.type === type)?.value;
  const localDate = `${part('year')}-${part('month')}-${part('day')}`;
  // Conservar la fecha real si la visita se registró otro día que el programado.
  return localDate === routeDate.slice(0, 10) ? time : `${time} (${calendarDate(localDate)})`;
}

function calendarDate(value: string): string {
  const [year, month, day] = value.slice(0, 10).split('-');
  return `${day}/${month}/${year}`;
}
