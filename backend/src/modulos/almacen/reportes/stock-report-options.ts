import { IcarReportOptions } from '../../../compartido/reportes/icar-report.types';
import { projectedAvailableQuantity } from '../inventory-calculations';

export interface StockReportItem {
  productId: string;
  productCode: number;
  productName: string;
  presentation: string;
  category: string;
  productLine: string;
  unit: string;
  physical: number;
  reserved: number;
}

export interface StockReport {
  items: StockReportItem[];
  filters: string[];
  generatedAt: Date;
  generatedBy: string;
}

export function buildStockReportOptions(report: StockReport, logoPath: string): IcarReportOptions {
  const rows = report.items.map(item => {
    const available = projectedAvailableQuantity(item.physical, item.reserved, 6);
    return { ...item, available, shortage: Math.max(0, -available) };
  });
  const number = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 6 });
  const quantity = (value: number) => ({ display: number.format(value), excel: value });
  return {
    title: 'Reporte de existencias actuales', code: 'ALM-EXISTENCIAS',
    pdfLayout: 'portrait', pdfTableFontSize: 7.5, maxPdfRowHeight: 180,
    periodLabel: new Intl.DateTimeFormat('es-BO', {
      timeZone: 'America/La_Paz', dateStyle: 'short', timeStyle: 'short',
    }).format(report.generatedAt),
    contextLabel: 'Consulta', filterLabel: 'Saldos actuales de Almacén',
    groupLabel: 'Detalle', footerLabel: 'Existencias de Almacén · Hora de Bolivia',
    generatedAt: report.generatedAt, generatedBy: report.generatedBy, logoPath,
    emptyMessage: 'No hay existencias o reservas para los filtros seleccionados.',
    metadata: [
      { label: 'Filtros aplicados', value: report.filters.join('\n') },
      { label: 'Lectura de cantidades', value: 'Disponible = físico menos reservado; puede ser negativo. Faltante = cantidad por abastecer. Cada fila utiliza su propia unidad.' },
    ],
    metrics: [
      { label: 'Productos', value: new Set(rows.map(row => row.productId)).size },
      { label: 'Presentaciones', value: rows.length },
      { label: 'Con faltante', value: rows.filter(row => row.shortage > 0).length },
    ],
    columns: [
      { key: 'code', label: 'Código', width: 38, align: 'center' },
      { key: 'product', label: 'Producto / presentación', width: 214 },
      { key: 'unit', label: 'Ud.', width: 32, align: 'center' },
      { key: 'physical', label: 'Físico', width: 66, align: 'right' },
      { key: 'reserved', label: 'Reservado', width: 66, align: 'right' },
      { key: 'available', label: 'Disponible', width: 66, align: 'right' },
      { key: 'shortage', label: 'Faltante', width: 66, align: 'right' },
    ],
    groups: rows.length ? [{ title: 'Existencias actuales', rows: rows.map(row => ({ values: {
      code: row.productCode,
      product: `${row.productName}\n${row.presentation}\nCategoría: ${row.category}\nLínea: ${row.productLine}`,
      unit: row.unit, physical: quantity(row.physical), reserved: quantity(row.reserved),
      available: quantity(row.available), shortage: quantity(row.shortage),
    } })) }] : [],
  };
}
