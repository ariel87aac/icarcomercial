// Solo datos ficticios; no accede a la base ni a servicios externos.
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const { buildStockReportOptions } = require('../dist/modulos/almacen/reportes/stock-report-options.js');
const { createIcarPdfReport } = require('../dist/compartido/reportes/icar-pdf-report.js');
const output = resolve(root, 'output/pdf/existencias');
await mkdir(output, { recursive: true });
const item = (code, name, overrides = {}) => ({
  productId: `product-${code}`, productCode: code, productName: name,
  presentation: 'Bolsa sellada al vacío de 1 kg', category: 'Embutidos frescos',
  productLine: 'Elaboración de embutidos', unit: 'KG', physical: 125.375, reserved: 90, ...overrides,
});
const sample = [
  item(101, 'Chorizo parrillero'),
  item(102, 'Salchicha tipo Viena', { physical: 10.125678, reserved: 12.5 }),
  item(103, 'Jamón artesanal', { physical: 0, reserved: 4.5 }),
  item(104, 'Mortadela especial', { physical: 80, reserved: 80 }),
  item(105, 'Producto en caja', { presentation: 'Caja de 12 unidades', unit: 'CJ', physical: 25, reserved: 2 }),
];
const many = Array.from({ length: 125 }, (_, i) => item(1000 + i,
  'Producto cárnico de elaboración especial con descripción extensa para comprobar la lectura del reporte de existencias',
  { presentation: 'Presentación institucional sellada al vacío de 2,5 kilogramos', physical: 12345.125678, reserved: 14000.123456 }));
for (const [name, items] of [['muestra', sample], ['varias-paginas', many], ['sin-resultados', []]]) {
  const report = { items, filters: ['Con existencia física o reservas', 'Búsqueda: Sin restricción', 'Categoría: Todas', 'Línea: Todas'],
    generatedAt: new Date('2026-11-26T14:30:00Z'), generatedBy: 'Prueba de formato — datos ficticios' };
  const options = buildStockReportOptions(report, '');
  await writeFile(resolve(output, `existencias-${name}.pdf`), await createIcarPdfReport(options));
}
console.log(`PDF ficticios guardados en ${output}`);
