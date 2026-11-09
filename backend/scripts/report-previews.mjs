// Muestras reproducibles con datos ficticios. No conecta a la base de datos.
// Ejecutar desde la raíz: npm --prefix backend run build && node backend/scripts/report-previews.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const { createIcarPdfReport } = require('../dist/compartido/reportes/icar-pdf-report.js');
const { createThermalDeliveryTicketPdf } = require('../dist/compartido/reportes/icar-thermal-ticket.js');
const { createSaleVoucherReport } = require('../dist/modulos/ventas-cobranzas/sale-voucher-report.js');
const destination = resolve(root, 'output/pdf');
await mkdir(destination, { recursive: true });
process.chdir(resolve(root, 'backend')); // Mismo directorio de ejecución que la aplicación.
const generatedAt = new Date('2026-11-08T16:00:00Z');
const generatedBy = 'Usuario de demostración';
const items = [
  { code: '1001', description: 'Chorizo parrillero', presentation: 'Bolsa de 1 kg', unit: 'kg', prepared: 5, delivered: 5, returned: 0, unitPrice: 38.5, subtotal: 192.5 },
  { code: '1002', description: 'Jamón cocido artesanal', presentation: 'Pieza fraccionada al peso', unit: 'kg', prepared: 3, delivered: 2.5, returned: 0.5, unitPrice: 52, subtotal: 130 },
];
const ticket = {
  title: 'COMPROBANTE DE ENTREGA PARCIAL', orderCode: 'DEMO-205', route: 'RUTA-DEMO-12',
  deliveryMode: 'REPARTO', customer: 'Almacén de demostración', taxId: '0000000', phone: '00000000',
  address: 'Avenida de ejemplo, edificio de demostración, planta baja', zone: 'Centro',
  requestedDate: '08/11/2026', paymentCondition: 'CREDITO - 7 días', result: 'ENTREGA PARCIAL',
  observation: 'MUESTRA FICTICIA. Se devuelve 0,5 kg.', responsible: generatedBy,
  saleCode: 'DEMO-51', dueDate: '15/11/2026', items, total: 322.5, generatedBy, generatedAt,
};
await writeFile(resolve(destination, 'ticket-80mm.pdf'), await createThermalDeliveryTicketPdf(ticket));
await writeFile(resolve(destination, 'carta-vertical.pdf'), await createSaleVoucherReport({
  code: 51, issuedDate: '2026-11-08', dueDate: '2026-11-15', total: '322.50', balance: '322.50',
  status: 'PENDIENTE', customer: { businessName: ticket.customer }, order: { code: ticket.orderCode },
  details: items.map(item => ({ productSnapshot: item.description, presentationSnapshot: item.presentation,
    deliveredQuantity: item.delivered, unitSnapshot: item.unit, unitPrice: item.unitPrice, subtotal: item.subtotal })),
}, 'DEMO-001', generatedBy));
const report = {
  title: 'Reporte diario de producción', code: 'DEMO-PRODUCCION',
  periodLabel: '08/11/2026 · MUESTRA FICTICIA', filterLabel: 'Todas las áreas', generatedAt, generatedBy,
  logoPath: resolve(root, 'backend/assets/icar-logo.jpg'),
  metrics: [{ label: 'Productos', value: 80 }, { label: 'Cantidad', value: '1.000,00 kg' }],
  columns: [{ key: 'code', label: 'Código', width: 90 }, { key: 'product', label: 'Producto', width: 450 },
    { key: 'quantity', label: 'Producido', width: 188, align: 'right' }],
  groups: [{ title: 'Cárnicos', rows: Array.from({ length: 80 }, (_, i) => ({ values: {
    code: `DEMO-${i + 1}`, product: i === 2 ? 'Descripción extensa de producto para revisar el ajuste del texto y la legibilidad de la tabla en el formato compartido del sistema ICAR' : items[i % 2].description,
    quantity: '12,500 kg',
  } })) }],
};
await writeFile(resolve(destination, 'carta-horizontal.pdf'), await createIcarPdfReport(report));
await writeFile(resolve(destination, 'carta-vacia.pdf'), await createIcarPdfReport({ ...report, groups: [], metrics: [{ label: 'Productos', value: 0 }] }));
console.log(`Muestras ficticias guardadas en ${destination}`);
