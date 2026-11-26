import { describe, expect, it } from 'vitest';
import { buildStockReportOptions, StockReport, StockReportItem } from './stock-report-options';

const item: StockReportItem = {
  productId: 'product-1', productCode: 101, productName: 'Chorizo parrillero',
  presentation: 'Bolsa de 1 kg', category: 'Embutidos', productLine: 'Frescos',
  unit: 'KG', physical: 10.125678, reserved: 12.5,
};
const report = (items: StockReportItem[]): StockReport => ({
  items, filters: ['Categoría: Embutidos'], generatedAt: new Date('2026-11-26T03:30:00Z'), generatedBy: 'Prueba',
});

describe('reporte de existencias actuales', () => {
  it('conserva disponibilidad negativa y calcula el faltante con seis decimales', () => {
    const options = buildStockReportOptions(report([item]), '');
    expect(options.groups[0].rows[0].values).toMatchObject({
      physical: { excel: 10.125678 }, reserved: { excel: 12.5 },
      available: { display: '-2,374322', excel: -2.374322 },
      shortage: { display: '2,374322', excel: 2.374322 },
    });
  });

  it('no crea faltantes por ruido decimal y conserva el saldo completamente reservado', () => {
    const options = buildStockReportOptions(report([
      { ...item, physical: 0.3, reserved: 0.1 + 0.2 },
      { ...item, physical: 0.000003, reserved: 0.000001 },
      { ...item, physical: 0, reserved: 4.5 },
    ]), '');
    expect(options.groups[0].rows.map(row => row.values.available)).toEqual([
      { display: '0', excel: 0 }, { display: '0,000002', excel: 0.000002 }, { display: '-4,5', excel: -4.5 },
    ]);
    expect(options.metrics[2].value).toBe(1);
  });

  it('cuenta productos únicos sin sumar cantidades de unidades distintas', () => {
    const options = buildStockReportOptions(report([
      item, { ...item, presentation: 'Caja', unit: 'CJ', physical: 3, reserved: 1 },
      { ...item, productId: 'product-2', unit: 'UND', physical: 8, reserved: 0 },
    ]), '');
    expect(options.metrics.map(metric => metric.value)).toEqual([2, 3, 1]);
    expect(options.groups[0].rows.map(row => row.values.unit)).toEqual(['KG', 'CJ', 'UND']);
  });

  it('mantiene todos los registros y representa una consulta sin resultados', () => {
    const options = buildStockReportOptions(report(Array.from({ length: 125 }, () => item)), '');
    expect(options.groups[0].rows).toHaveLength(125);
    const empty = buildStockReportOptions(report([]), '');
    expect(empty.groups).toEqual([]);
    expect(empty.metrics.every(metric => metric.value === 0)).toBe(true);
    expect(empty.metadata?.[0].value).toBe('Categoría: Embutidos');
  });
});
