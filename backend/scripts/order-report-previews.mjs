// Ejecutar después de compilar backend. No consulta PostgreSQL ni envía mensajes.
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const { buildProductionOrderReport, buildProductionOrderReportOptions } = require('../dist/modulos/produccion/reportes/production-order-report.js');
const { createIcarPdfReport } = require('../dist/compartido/reportes/icar-pdf-report.js');
const { createIcarXlsxReport } = require('../dist/compartido/reportes/icar-xlsx-report.js');
const output = resolve(root, 'output/pdf/reporte-op');
await mkdir(output, { recursive: true });
const base = {
  orderId: '00000000-0000-4000-8000-000000000410', orderCode: 410, orderStatus: 'CERRADA_INCOMPLETA',
  createdAt: '2026-11-24T13:30:00Z', closedAt: '2026-11-25T22:30:00Z', canceledAt: null,
  deliveryDate: '2026-11-26', areaId: 'area-1', areaName: 'Embutidos', categoryName: 'Embutidos frescos',
  presentationDescription: 'Bolsa sellada al vacío de 1 kg', unitAbbreviation: 'KG',
  plannedQuantity: '125.375', preparedQuantity: '125.375', stage: 'COMPLETADO',
  startedAt: '2026-11-25T11:15:00Z', completedAt: '2026-11-25T20:00:00Z', finalDeliveredAt: '2026-11-25T19:20:00Z',
};
const row = (id, productName, extra = {}) => ({ ...base, detailId: `detalle-${id}`, productCode: `${1000+id}`, productName, ...extra });
const rows = [row(1, 'Chorizo parrillero'), row(2, 'Salchicha tipo Viena', { stage: 'CERRADO_CON_INCIDENCIA', preparedQuantity: '123.25' }),
  row(3, 'Jamón artesanal', { areaId: 'area-2', areaName: 'Cocidos', categoryName: 'Productos cocidos', startedAt: '2026-11-24T14:15:00Z' }),
  row(4, 'Mortadela especial', { stage: 'CANCELADO', startedAt: null, completedAt: base.closedAt, finalDeliveredAt: null, preparedQuantity: '0' })];
const active = rows.map((r,i)=>({ ...r, orderStatus:'EN_PROCESO',closedAt:null,
  stage:i===0?'PENDIENTE_RECEPCION':i===1?'EN_PROCESO':'PENDIENTE',
  startedAt:i<2?base.startedAt:null,completedAt:i===0?base.completedAt:null,finalDeliveredAt:i===0?base.finalDeliveredAt:null }));
const longRows = Array.from({length:60},(_,i)=>row(i+1,
  'Producto cárnico con descripción extensa para comprobar la lectura completa, la presentación y las fechas en el reporte por orden',
  { areaId:i<40?'area-1':'area-2',areaName:i<40?'Elaboración de embutidos y especialidades':'Cocidos',
    categoryName:'Productos de elaboración especial',presentationDescription:'Presentación institucional sellada al vacío de 2,5 kilogramos',
    plannedQuantity:'12345.125678',preparedQuantity:'12345.125678' }));
for(const [name,data] of [['muestra',rows],['en-proceso',active],['varias-paginas',longRows],
  ['cancelada',rows.map(r=>({...r,orderStatus:'CANCELADA',closedAt:null,canceledAt:base.closedAt,stage:'CANCELADO'}))]]) {
  const report=buildProductionOrderReport(data,'Prueba de formato - datos ficticios',new Date('2026-11-25T23:00:00Z'));
  await writeFile(resolve(output,`reporte-op-${name}.json`),JSON.stringify(report,null,2));
  for(const format of ['PDF','XLSX']) {
    const options=buildProductionOrderReportOptions(report,'',format);
    await writeFile(resolve(output,`reporte-op-${name}.${format.toLowerCase()}`),await (format==='PDF'?createIcarPdfReport(options):createIcarXlsxReport(options)));
  }
}
console.log(`Muestras ficticias guardadas en ${output}`);
