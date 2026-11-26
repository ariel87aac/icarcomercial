// Modelos reales con datos ficticios. No conecta a PostgreSQL ni a mensajería.
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const { buildReceiptReportOptions } = require('../dist/modulos/almacen/reportes/receipt-report-options.js');
const { createIcarPdfReport } = require('../dist/compartido/reportes/icar-pdf-report.js');
const output = resolve(root, 'output/pdf/recepciones');
await mkdir(output, { recursive: true });
function record(index, kind, long = false) {
  const received = index % 3 !== 0;
  const item = { code: 1000 + index, product: long
    ? 'Producto cárnico de elaboración especial con descripción extensa para verificar el formato del reporte'
    : ['Chorizo parrillero', 'Salchicha tipo Viena', 'Jamón artesanal'][index % 3],
    presentation: 'Bolsa sellada al vacío de 1 kg', unit: 'KG', expected: 125.375678,
    received: received ? (index % 3 === 1 ? 120 : 0) : null,
    context: kind === 'production' ? 'Área: Elaboración de embutidos\nEntrega parcial' : 'Zona: Centro\nVehículo: 1234-ABC' };
  return { id: `record-${index}`, title: kind === 'production' ? `OP-${index + 1} · Elaboración de embutidos` : `RET-${index + 1} · RUT-${index + 1}`,
    received, registeredAt: new Date('2026-11-25T20:30:00Z'), registeredBy: 'Responsable de prueba',
    receivedAt: received ? new Date('2026-11-26T11:15:00Z') : null, receivedBy: received ? 'Almacén de prueba' : null,
    items: kind === 'production' ? [item] : [item, { ...item, code: 2000 + index, product: 'Producto en caja', presentation: 'Caja de 12 unidades', unit: 'CJ', expected: 12, received: received ? 12 : null }],
    notes: received ? [{ label: 'Observación de Almacén', text: long
      ? 'Se verificó el producto y la diferencia durante la recepción. '.repeat(15) + `FIN-OBS-${index}`
      : 'Diferencia verificada al recibir en Almacén.' }] : [] };
}
for (const kind of ['production', 'returns']) {
  const prefix = kind === 'production' ? 'entregas-produccion' : 'retornos-recorrido';
  for (const [name, records] of [
    ['muestra', Array.from({ length: 3 }, (_, i) => record(i, kind))],
    ['varias-paginas', Array.from({ length: 25 }, (_, i) => record(i, kind, true))],
    ['sin-resultados', []],
  ]) {
    const report = { kind, from: '2026-11-01', to: '2026-11-26', records,
      generatedAt: new Date('2026-11-26T14:30:00Z'), generatedBy: 'Prueba de formato - datos ficticios' };
    const pdf = await createIcarPdfReport(buildReceiptReportOptions(report, ''));
    await writeFile(resolve(output, `${prefix}-${name}.pdf`), pdf);
  }
}
console.log(`Muestras de ambos reportes guardadas en ${output}`);
