// Propuesta carta de bajo consumo de tinta; datos ficticios, sin base de datos.
// npm --prefix backend run build && node backend/scripts/report-ink-saving-previews.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { createIcarPdfReport } = require('../dist/compartido/reportes/icar-pdf-report.js');
const destination = fileURLToPath(new URL('../../output/pdf/propuesta-carta/', import.meta.url));
await mkdir(destination, { recursive: true });
const base = {
  pdfStyle: 'ink-saving', title: 'Comprobante interno de venta', code: 'DEMO-001',
  pdfLayout: 'portrait', periodLabel: '09/11/2026', contextLabel: 'Cliente', filterLabel: 'Almacén de demostración',
  generatedAt: new Date('2026-11-09T16:00:00Z'), generatedBy: 'Usuario de demostración', logoPath: '',
  groupLabel: 'DETALLE', metrics: [{ label: 'Total', value: 'Bs 322,50' }, { label: 'Saldo', value: 'Bs 322,50' },
    { label: 'Estado', value: 'PENDIENTE' }, { label: 'Productos', value: 2 }],
  columns: [{ key: 'product', label: 'Producto', width: 170 }, { key: 'presentation', label: 'Presentación', width: 100 },
    { key: 'quantity', label: 'Cantidad', width: 70, align: 'right' }, { key: 'price', label: 'Precio unitario', width: 90, align: 'right' },
    { key: 'subtotal', label: 'Subtotal', width: 118, align: 'right' }],
  groups: [{ title: 'DOCUMENTO INTERNO - NO CONSTITUYE FACTURA · MUESTRA FICTICIA', rows: [
    { values: { product: 'Chorizo parrillero', presentation: 'Bolsa de 1 kg', quantity: '5 kg', price: 'Bs 38,50', subtotal: 'Bs 192,50' } },
    { values: { product: 'Jamón cocido artesanal', presentation: 'Pieza fraccionada al peso', quantity: '2,5 kg', price: 'Bs 52,00', subtotal: 'Bs 130,00' } },
  ] }],
};
await writeFile(`${destination}carta-vertical.pdf`, await createIcarPdfReport(base));
const landscape = {
  ...base, title: 'Reporte diario de producción', code: 'DEMO-PRODUCCION', pdfLayout: 'landscape',
  contextLabel: 'Áreas', filterLabel: 'Todas las áreas', groupLabel: 'ÁREA',
  metrics: [{ label: 'Productos', value: 80 }, { label: 'Cantidad', value: '1.000,00 kg' }],
  columns: [{ key: 'code', label: 'Código', width: 90 }, { key: 'product', label: 'Producto', width: 450 },
    { key: 'quantity', label: 'Producido', width: 188, align: 'right' }],
  groups: [{ title: 'Cárnicos · MUESTRA FICTICIA', rows: Array.from({ length: 80 }, (_, i) => ({ values: {
    code: `DEMO-${i + 1}`, product: i === 2 ? 'Descripción extensa de producto para revisar el ajuste del texto y la legibilidad de la tabla en el formato compartido del sistema ICAR' : 'Chorizo parrillero', quantity: '12,500 kg',
  } })) }],
};
await writeFile(`${destination}carta-horizontal.pdf`, await createIcarPdfReport(landscape));
await writeFile(`${destination}carta-vacia.pdf`, await createIcarPdfReport({ ...landscape, groups: [], metrics: [{ label: 'Productos', value: 0 }] }));
console.log(destination);
