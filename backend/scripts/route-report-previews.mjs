// Solo datos ficticios: no conecta a la base de datos ni envía notificaciones.
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const { buildRouteDeliveryReport } = require('../dist/modulos/distribucion/reportes/route-delivery-report.js');
const { createIcarPdfReport } = require('../dist/compartido/reportes/icar-pdf-report.js');
const output = resolve(root, 'output/pdf/reparto-ruta-simple');
await mkdir(output, { recursive: true });

function delivery(index, long = false, pending = false) {
  return {
    id: `delivery-${index}`, position: index + 1,
    order: { code: long ? `PED-2026-ICAR-${String(index + 1).padStart(27, '0')}` : `PED-${String(index + 1).padStart(3, '0')}` },
    result: pending ? null : {
      result: ['ENTREGADA', 'ENTREGA_PARCIAL', 'NO_ENTREGADA'][index % 3],
      occurredAt: new Date(`2026-11-26T${String(13 + index % 6).padStart(2, '0')}:15:30Z`),
    },
  };
}

for (const [name, count, long, preliminary] of [
  ['liquidada', 6, false, false], ['varias-paginas', 120, true, false],
  ['sin-pedidos', 0, false, true], ['preliminar', 3, false, true],
]) {
  const route = {
    code: 'RUT-PRUEBA-026', date: '2026-11-26', status: preliminary ? 'EN_REPARTO' : 'LIQUIDADA',
    deliveries: Array.from({ length: count }, (_, index) => delivery(index, long, preliminary && index === 2)),
  };
  if (preliminary && route.deliveries[0]) route.deliveries[0].result.occurredAt = new Date('2026-11-26T03:59:59Z');
  const report = buildRouteDeliveryReport({ route, generatedBy: 'Prueba - datos ficticios',
    generatedAt: new Date('2026-11-26T22:30:00Z'), logoPath: '' });
  await writeFile(resolve(output, `reparto-${name}.pdf`), await createIcarPdfReport(report));
}
console.log(`Reportes ficticios guardados en ${output}`);
