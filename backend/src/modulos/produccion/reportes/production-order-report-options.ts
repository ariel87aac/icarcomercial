import { IcarReportColumn, IcarReportOptions } from '../../../compartido/reportes/icar-report.types';
import type { ProductionOrderReport } from './production-order-report';
import { ProductionReportFormat } from './production-report.dto';
import { missingOrderEnd, missingProductionEnd, missingProductionStart, productionDateCell } from './production-report-dates';

export function buildProductionOrderReportOptions(
  report: ProductionOrderReport, logoPath: string, format = ProductionReportFormat.PDF,
): IcarReportOptions {
  const pdf = format === ProductionReportFormat.PDF;
  const columns: IcarReportColumn[] = pdf ? [
    { key: 'code', label: 'Código', width: 36, align: 'center' },
    { key: 'product', label: 'Producto / presentación', width: 142 },
    { key: 'requested', label: 'Solicitada', width: 58, align: 'right' },
    { key: 'prepared', label: 'Preparada', width: 58, align: 'right' },
    { key: 'stage', label: 'Estado', width: 64, align: 'center' },
    { key: 'startedAt', label: 'Inicio prod.', width: 66, align: 'center' },
    { key: 'completedAt', label: 'Fin prod.', width: 66, align: 'center' },
    { key: 'duration', label: 'Tiempo total', width: 58, align: 'center' },
  ] : [
    { key: 'code', label: 'Código', width: 36, excelWidth: 12 },
    { key: 'product', label: 'Producto', width: 100, excelWidth: 34 },
    { key: 'presentation', label: 'Presentación', width: 80, excelWidth: 26 },
    { key: 'category', label: 'Categoría', width: 60, excelWidth: 24 },
    { key: 'requested', label: 'Cantidad solicitada', width: 50, excelWidth: 20, align: 'right' },
    { key: 'prepared', label: 'Cantidad preparada', width: 50, excelWidth: 20, align: 'right' },
    { key: 'unit', label: 'Unidad', width: 30, excelWidth: 12 },
    { key: 'stage', label: 'Estado', width: 50, excelWidth: 28 },
    { key: 'startedAt', label: 'Inicio de producción', width: 46, excelWidth: 23, excelNumberFormat: 'dd/mm/yyyy hh:mm' },
    { key: 'completedAt', label: 'Fin de producción', width: 46, excelWidth: 23, excelNumberFormat: 'dd/mm/yyyy hh:mm' },
    { key: 'duration', label: 'Tiempo total de producción', width: 58, excelWidth: 24, excelNumberFormat: '[h]:mm:ss', align: 'center' },
  ];
  return {
    title: `Reporte de producción OP-${report.order.code}`, code: 'PROD-ORDEN',
    worksheetName: `OP-${report.order.code}`, pdfLayout: 'portrait', pdfTableFontSize: 7.5,
    maxPdfRowHeight: 120, periodLabel: `Entrega ${dateOnly(report.order.deliveryDate)}`,
    contextLabel: 'Estado', filterLabel: STATUS_LABELS[report.order.status], groupLabel: 'Área',
    emptyMessage: 'La orden no contiene productos autorizados.', footerLabel: `Reporte OP-${report.order.code}`,
    generatedBy: report.generatedBy, generatedAt: new Date(report.generatedAt), logoPath, columns,
    metadata: [
      { label: 'Creación de la OP', value: productionDateCell(report.order.createdAt, 'Sin registro') },
      { label: 'Finalización de la OP', value: productionDateCell(report.order.closedAt, missingOrderEnd(report.order.status)) },
      ...(report.order.status === 'CANCELADA' ? [{ label: 'Cancelación de la OP', value: productionDateCell(report.order.canceledAt, 'Sin registro') }] : []),
      { label: 'Fechas y horas', value: 'Bolivia (UTC-4). Fin del producto: entrega final de planta.' },
      { label: 'Cantidad solicitada', value: 'Cantidad planificada, incluido el ajuste por lote.' },
      { label: 'Tiempo total', value: 'Horas:minutos:segundos entre inicio y fin. Incluye pausas.' },
    ],
    metrics: [
      { label: 'Áreas involucradas', value: report.metrics.areaCount },
      { label: 'Productos solicitados', value: report.metrics.productCount },
      { label: 'Productos completados', value: report.metrics.completedCount },
    ],
    groups: report.groups.map(group => ({ title: group.areaName, rows: group.rows.map(row => ({ values: {
      code: row.productCode,
      product: pdf ? `${row.productName}\n${row.presentationDescription ?? 'Sin presentación'}\nCategoría: ${row.categoryName ?? 'Sin categoría'}` : row.productName,
      presentation: row.presentationDescription ?? 'Sin presentación', category: row.categoryName ?? 'Sin categoría',
      requested: quantityCell(row.requestedQuantity, pdf ? row.unitAbbreviation : undefined),
      prepared: quantityCell(row.preparedQuantity, pdf ? row.unitAbbreviation : undefined),
      unit: row.unitAbbreviation, stage: STAGE_LABELS[row.stage],
      startedAt: dateCell(row.startedAt, missingProductionStart(row.stage), pdf),
      completedAt: dateCell(row.completedAt, missingProductionEnd(row.stage), pdf),
      duration: { display: row.productionDuration.display, excel: row.productionDuration.seconds === null
        ? row.productionDuration.display : row.productionDuration.seconds / 86400 },
    } })) })),
  };
}

function dateCell(value: string | null, missing: string, pdf: boolean) {
  const cell = productionDateCell(value, missing);
  return { ...cell, display: pdf && value ? cell.display.replace(' ', '\n') : cell.display };
}

const STATUS_LABELS: Record<string, string> = {
  BORRADOR: 'Borrador', EMITIDA: 'Emitida', EN_PROCESO: 'En proceso', CERRADA: 'Completada',
  CANCELADA: 'Cancelada', CERRADA_INCOMPLETA: 'Completada con faltantes',
};
const STAGE_LABELS: Record<string, string> = {
  PENDIENTE: 'Pendiente', EN_PROCESO: 'En proceso', PENDIENTE_RECEPCION: 'Pendiente recepción',
  RECIBIDO_PARCIAL: 'Recibido parcial', COMPLETADO: 'Completado',
  CERRADO_CON_INCIDENCIA: 'Completado con incidencia', CANCELADO: 'Cancelado',
};
function quantityCell(value: string, unit?: string) {
  const quantity = Math.round(Number(value) * 1_000_000) / 1_000_000;
  return { display: new Intl.NumberFormat('es-BO', { maximumFractionDigits: 6 }).format(quantity) + (unit ? `\n${unit}` : ''), excel: quantity };
}
function dateOnly(value: string): string { return value.split('-').reverse().join('/'); }
