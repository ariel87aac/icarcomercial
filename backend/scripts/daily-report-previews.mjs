// Ejecutar después de compilar backend. Solo datos ficticios; sin base ni mensajería.
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const { buildDailyProductionReportOptions } = require('../dist/modulos/produccion/reportes/production-daily-report-options.js');
const { createIcarPdfReport } = require('../dist/compartido/reportes/icar-pdf-report.js');
const { createIcarXlsxReport } = require('../dist/compartido/reportes/icar-xlsx-report.js');
const output = resolve(root, 'output/pdf/produccion-diaria');
await mkdir(output, { recursive: true });
const row = (id, productName, extra = {}) => ({
  areaId: 'area-1', areaName: 'Embutidos', categoryName: 'Embutidos frescos',
  productCode: String(1000 + id), productName, presentationDescription: 'Bolsa sellada al vacío de 1 kg',
  unitAbbreviation: 'KG', producedQuantity: '125.375', deliveryCount: 3,
  firstDeliveredAt: new Date('2026-11-25T11:15:00Z'), lastDeliveredAt: new Date('2026-11-25T19:20:00Z'), ...extra,
});
const rows = [row(1, 'Chorizo parrillero'), row(2, 'Salchicha tipo Viena', { producedQuantity: '12345.125678' }),
  row(3, 'Jamón artesanal', { areaId: 'area-2', areaName: 'Cocidos', categoryName: 'Productos cocidos',
    firstDeliveredAt: new Date('2026-11-25T04:00:00Z'), lastDeliveredAt: new Date('2026-11-25T04:00:00Z'), deliveryCount: 1 }),
  row(4, 'Producto de muestra sin clasificación', { areaId: null, areaName: null, categoryName: null,
    presentationDescription: null, producedQuantity: '20', unitAbbreviation: 'UND', deliveryCount: 1 })];
const longRows = Array.from({ length: 60 }, (_, i) => row(i + 1,
  'Producto cárnico de elaboración especial con descripción extensa para comprobar la presentación completa en el reporte diario',
  { presentationDescription: 'Presentación institucional sellada al vacío de 2,5 kilogramos', producedQuantity: '12345.125678',
    categoryName: 'Productos de elaboración especial', areaName: 'Elaboración de embutidos y especialidades' }));
for (const [name, data] of [['muestra', rows], ['varias-paginas', longRows], ['sin-resultados', []]]) {
  const groups = new Map(), totals = new Map();
  for (const item of data) {
    const key = item.areaId ?? 'none';
    const group = groups.get(key) ?? { areaId: item.areaId, areaName: item.areaName ?? 'Sin área asignada', rows: [] };
    group.rows.push(item); groups.set(key, group);
    totals.set(item.unitAbbreviation, (totals.get(item.unitAbbreviation) ?? 0) + Number(item.producedQuantity));
  }
  const report = { date: '2026-11-25', areaIds: [], areaNames: [...groups.values()].map(g => g.areaName),
    generatedAt: '2026-11-25T23:00:00Z', generatedBy: 'Prueba de formato - datos ficticios',
    metrics: { areaCount: groups.size, productCount: data.length, deliveryCount: data.reduce((s,r) => s + r.deliveryCount, 0),
      quantityByUnit: [...totals].map(([unit, quantity]) => ({ unit, quantity })) }, groups: [...groups.values()] };
  await writeFile(resolve(output, `produccion-diaria-${name}.json`), JSON.stringify(report, null, 2));
  for (const format of ['PDF', 'XLSX']) {
    const options = buildDailyProductionReportOptions(report, '', format);
    await writeFile(resolve(output, `produccion-diaria-${name}.${format.toLowerCase()}`),
      await (format === 'PDF' ? createIcarPdfReport(options) : createIcarXlsxReport(options)));
  }
}
console.log(`Muestras ficticias guardadas en ${output}`);
