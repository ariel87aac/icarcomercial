import { IcarReportColumn, IcarReportOptions } from '../../../compartido/reportes/icar-report.types';
import type { DailyProductionReport } from './production-report.service';
import { ProductionReportFormat } from './production-report.dto';

export function buildDailyProductionReportOptions(
  report: DailyProductionReport, logoPath: string, format = ProductionReportFormat.PDF,
): IcarReportOptions {
  const pdf = format === ProductionReportFormat.PDF;
  const columns: IcarReportColumn[] = pdf ? [
    { key: 'code', label: 'Código', width: 36, align: 'center' },
    { key: 'product', label: 'Producto / presentación', width: 244 },
    { key: 'quantity', label: 'Producido', width: 84, align: 'right' },
    { key: 'deliveries', label: 'Entregas', width: 64, align: 'center' },
    { key: 'schedule', label: 'Horario de entregas', width: 120, align: 'center' },
  ] : [
    { key: 'code', label: 'Código', width: 48, excelWidth: 11, align: 'center' },
    { key: 'product', label: 'Producto', width: 172, excelWidth: 28 },
    { key: 'presentation', label: 'Presentación', width: 145, excelWidth: 24 },
    { key: 'category', label: 'Categoría', width: 100, excelWidth: 18 },
    { key: 'quantity', label: 'Producido', width: 70, excelWidth: 14, align: 'right' },
    { key: 'unit', label: 'Unidad', width: 55, excelWidth: 11, align: 'center' },
    { key: 'deliveries', label: 'Entregas', width: 55, excelWidth: 11, align: 'center' },
    { key: 'schedule', label: 'Horario', width: 83, excelWidth: 18, align: 'center' },
  ];
  return {
    title: 'Reporte diario de producción', code: 'PROD-DIARIO',
    pdfLayout: 'portrait', pdfTableFontSize: 7.5, maxPdfRowHeight: 120,
    periodLabel: new Intl.DateTimeFormat('es-BO', { dateStyle: 'long' }).format(new Date(`${report.date}T12:00:00`)),
    filterLabel: report.areaNames.length ? report.areaNames.join(', ') : 'Todas las áreas',
    generatedBy: report.generatedBy, generatedAt: new Date(report.generatedAt), logoPath, columns,
    ...(pdf ? { metadata: [
      { label: 'Horario de entregas', value: 'Primera y última entrega del día. Hora de Bolivia (UTC-4).' },
      { label: 'Cantidad producida', value: 'Suma de las entregas registradas en la fecha seleccionada.' },
    ] } : {}),
    metrics: [
      { label: 'Áreas con producción', value: report.metrics.areaCount },
      { label: 'Productos elaborados', value: report.metrics.productCount },
      { label: 'Entregas registradas', value: report.metrics.deliveryCount },
    ],
    groups: report.groups.map(group => ({ title: group.areaName, rows: group.rows.map(row => ({ values: {
      code: row.productCode,
      product: pdf ? `${row.productName}\n${row.presentationDescription ?? 'Sin presentación'}\nCategoría: ${row.categoryName ?? 'Sin categoría'}` : row.productName,
      presentation: row.presentationDescription ?? 'Sin presentación',
      category: row.categoryName ?? 'Sin categoría',
      quantity: quantityCell(row.producedQuantity, pdf ? row.unitAbbreviation : undefined),
      unit: row.unitAbbreviation, deliveries: Number(row.deliveryCount),
      schedule: `${time(row.firstDeliveredAt)} - ${time(row.lastDeliveredAt)}`,
    } })) })),
  };
}

function quantityCell(value: string, unit?: string) {
  const quantity = Number.isFinite(Number(value)) ? Number(value) : 0;
  return { display: new Intl.NumberFormat('es-BO', { maximumFractionDigits: 6 }).format(quantity) + (unit ? `\n${unit}` : ''), excel: quantity };
}

function time(value: Date): string {
  return new Intl.DateTimeFormat('es-BO', {
    timeZone: 'America/La_Paz', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(new Date(value));
}
