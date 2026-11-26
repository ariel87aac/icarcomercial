import { IcarReportOptions, IcarReportRow } from '../../../compartido/reportes/icar-report.types';
import { projectedAvailableQuantity } from '../inventory-calculations';
import { ReceiptReport, ReceiptReportRecord } from './receipt-report.types';

const number = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 6 });
const time = new Intl.DateTimeFormat('es-BO', {
  timeZone: 'America/La_Paz', dateStyle: 'short', timeStyle: 'short',
});
const quantity = (value: number | null) => value === null ? '—' : { display: number.format(value), excel: value };

export function buildReceiptReportOptions(report: ReceiptReport, logoPath: string): IcarReportOptions {
  const production = report.kind === 'production';
  const receivedCount = report.records.filter(record => record.received).length;
  return {
    title: production ? 'Entregas de Producción a Almacén' : 'Retornos de recorrido a Almacén',
    code: production ? 'ALM-ENTREGAS' : 'ALM-RETORNOS',
    pdfLayout: 'portrait', pdfTableFontSize: 7.5, maxPdfRowHeight: 450,
    periodLabel: `${date(report.from)} al ${date(report.to)}`,
    contextLabel: 'Estados', filterLabel: 'Pendientes y recibidos', groupLabel: production ? 'Entrega' : 'Retorno',
    footerLabel: 'Recepciones de Almacén · Hora de Bolivia',
    emptyMessage: production ? 'No hay entregas de Producción en el rango seleccionado.' : 'No hay retornos de recorrido en el rango seleccionado.',
    generatedAt: report.generatedAt, generatedBy: report.generatedBy, logoPath,
    metadata: [
      { label: 'Fecha utilizada para el rango', value: production
        ? 'Fecha de entrega de Producción. Ambos días completos, en hora de Bolivia (UTC-4).'
        : 'Fecha de creación de la orden de retorno. Ambos días completos, en hora de Bolivia (UTC-4).' },
      { label: 'Cantidades y diferencias', value: 'Diferencia = recibido menos enviado. Los pendientes no tienen cantidad recibida ni diferencia. Cada producto conserva su unidad.' },
    ],
    metrics: [
      { label: production ? 'Entregas' : 'Órdenes de retorno', value: report.records.length },
      { label: 'Recibidos', value: receivedCount },
      { label: 'Pendientes', value: report.records.length - receivedCount },
    ],
    columns: [
      { key: 'record', label: 'Registro / recepción', width: 130 },
      { key: 'product', label: 'Producto / detalle', width: 214 },
      { key: 'expected', label: production ? 'Entregado' : 'Retornado', width: 68, align: 'right' },
      { key: 'received', label: 'Recibido', width: 68, align: 'right' },
      { key: 'difference', label: 'Diferencia', width: 68, align: 'right' },
    ],
    groups: report.records.map(record => ({ title: record.title, rows: recordRows(record, production) })),
  };
}

function recordRows(record: ReceiptReportRecord, production: boolean): IcarReportRow[] {
  const status = record.received ? 'Recibido' : 'Pendiente';
  const registered = `${production ? 'Entrega' : 'Retorno'}: ${time.format(new Date(record.registeredAt))}`;
  const receipt = record.received
    ? `Recepción: ${record.receivedAt ? time.format(new Date(record.receivedAt)) : 'Sin registro'}\nPor: ${record.receivedBy ?? 'Sin registro'}`
    : 'Recepción: Pendiente';
  const rows: IcarReportRow[] = record.items.map(item => ({ values: {
    record: `${registered}\nPor: ${record.registeredBy}\n${receipt}\nEstado: ${status}`,
    product: `${item.code} · ${item.product}\n${item.presentation}\nUnidad: ${item.unit}\n${item.context}`,
    expected: quantity(item.expected), received: quantity(item.received),
    difference: quantity(item.received === null ? null : projectedAvailableQuantity(item.received, item.expected, 6)),
  } }));
  for (const note of record.notes) {
    rows.push({ values: { record: note.label, product: note.text, expected: null, received: null, difference: null } });
  }
  return rows;
}

function date(value: string): string {
  return new Intl.DateTimeFormat('es-BO', { timeZone: 'UTC', dateStyle: 'short' }).format(new Date(`${value}T12:00:00Z`));
}
