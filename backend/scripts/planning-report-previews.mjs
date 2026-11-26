// Muestras ficticias sin base de datos ni servicios externos.
// Compilar backend y ejecutar desde la raíz: node backend/scripts/planning-report-previews.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const { buildProductionPlanningReport } = require('../dist/modulos/produccion/reportes/production-planning-report.js');
const { createIcarPdfReport } = require('../dist/compartido/reportes/icar-pdf-report.js');
const output = resolve(root, process.env.PLANNING_PREVIEW_OUTPUT ?? 'output/pdf/planificacion');
await mkdir(output, { recursive: true });
const areas = ['Embutidos', 'Cocidos', 'Frescos'];
const products = ['Chorizo parrillero', 'Jamón cocido artesanal', 'Hamburguesa de res', 'Salchicha tipo Viena', 'Mortadela especial', 'Chorizo criollo'];
const row = (index, extra = {}) => ({
  orderId: 'orden-ficticia', orderCode: 410, orderStatus: 'EMITIDA',
  deliveryDate: '2026-11-28', scheduledDate: '2026-11-27', sequence: index + 1,
  productId: `producto-${index}`, presentationId: `presentacion-${index}`, baseUnitId: 'kilogramo',
  productCode: 1000 + index, productName: products[index % products.length],
  presentationDescription: index % 2 ? 'Pieza fraccionada al peso' : 'Bolsa de 1 kg',
  categoryName: index % 2 ? 'Productos cocidos' : 'Embutidos frescos',
  areaId: `area-${index % 3}`, areaName: areas[index % 3], unitAbbreviation: 'KG',
  plannedQuantity: index % 2 ? '125.375' : '24.5', ...extra,
});
const regular = products.map((_, index) => row(index));
const stress = Array.from({ length: 70 }, (_, index) => row(index, {
  areaId: 'area-larga', areaName: 'Elaboración de productos cárnicos cocidos y especialidades para distribución',
  productName: `${products[index % products.length]} con descripción extensa para comprobar el ajuste completo del nombre del producto en varias líneas`,
  presentationDescription: 'Presentación institucional en bolsa sellada al vacío de 2,5 kilogramos',
  categoryName: 'Productos cárnicos de elaboración especial', plannedQuantity: '12345.125678',
}));
stress.push(row(71, { areaId: null, areaName: null }));

for (const [name, rows] of [['muestra', regular], ['texto-largo', stress]]) {
  for (const mode of ['TOTAL', 'AREAS']) {
    const options = buildProductionPlanningReport({ rows, mode,
      generatedBy: 'Prueba de formato - datos ficticios', generatedAt: new Date('2026-11-25T16:00:00Z'),
      logoPath: resolve(root, 'backend/assets/icar-logo.jpg') });
    const filename = `${mode === 'TOTAL' ? 'total-productos' : 'orden-por-area'}-${name}.pdf`;
    await writeFile(resolve(output, filename), await createIcarPdfReport(options));
    if (name === 'muestra') {
      await writeFile(resolve(output, `${mode.toLowerCase()}-vacio.pdf`), await createIcarPdfReport({
        ...options, groups: [], metrics: [{ label: 'Productos planificados', value: 0 }],
      }));
    }
  }
}
console.log(`PDF de planificación generados en ${output}`);
