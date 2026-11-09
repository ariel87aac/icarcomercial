import { ICAR_REPORT_THEME } from './icar-report-theme';

const PDFDocument = require('pdfkit') as typeof import('pdfkit');
const PAGE_WIDTH = ICAR_REPORT_THEME.thermal.widthMm / 25.4 * 72;
const MARGIN = ICAR_REPORT_THEME.thermal.margin;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

export interface ThermalDeliveryTicketItem {
  code: string;
  description: string;
  presentation: string;
  unit: string;
  prepared: number;
  delivered: number;
  returned: number;
  unitPrice: number;
  subtotal: number;
}

export interface ThermalDeliveryTicketModel {
  title: string;
  orderCode: string;
  route: string;
  deliveryMode: string;
  customer: string;
  taxId: string;
  phone: string;
  address: string;
  zone: string;
  requestedDate: string;
  paymentCondition: string;
  result: string;
  observation: string;
  responsible: string;
  saleCode: string;
  dueDate: string;
  items: ThermalDeliveryTicketItem[];
  total: number;
  generatedBy: string;
  generatedAt: Date;
}

export function createThermalDeliveryTicketPdf(model: ThermalDeliveryTicketModel): Promise<Buffer> {
  const doc = new PDFDocument({ autoFirstPage: false, bufferPages: true, info: { Title: model.title, Author: 'ICAR' } });
  doc.font(ICAR_REPORT_THEME.fonts.regular);
  const height = ticketHeight(doc, model);
  doc.addPage({ size: [PAGE_WIDTH, height], margins: { top: MARGIN, right: MARGIN, bottom: MARGIN, left: MARGIN } });
  const chunks: Buffer[] = [];
  const result = new Promise<Buffer>((resolve, reject) => {
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
  drawTicket(doc, model);
  doc.end();
  return result;
}

function drawTicket(doc: PDFKit.PDFDocument, model: ThermalDeliveryTicketModel): void {
  let y: number = MARGIN;
  doc.fillColor(ICAR_REPORT_THEME.thermal.ink).font(ICAR_REPORT_THEME.fonts.bold).fontSize(20).text(ICAR_REPORT_THEME.brand.name, MARGIN, y, { width: CONTENT_WIDTH, align: 'center' });
  y = doc.y + 1;
  doc.fontSize(7.5).text(ICAR_REPORT_THEME.brand.thermalCompany, MARGIN, y, { width: CONTENT_WIDTH, align: 'center' });
  y = doc.y + 1;
  doc.font(ICAR_REPORT_THEME.fonts.regular).fontSize(7).text(ICAR_REPORT_THEME.brand.tagline, MARGIN, y, { width: CONTENT_WIDTH, align: 'center' });
  y = rule(doc, doc.y + 6);
  doc.font(ICAR_REPORT_THEME.fonts.bold).fontSize(10).text(model.title, MARGIN, y, { width: CONTENT_WIDTH, align: 'center' });
  y = rule(doc, doc.y + 6);
  y = field(doc, y, 'Pedido', model.orderCode);
  y = field(doc, y, 'Ruta', model.route);
  y = field(doc, y, 'Modalidad', model.deliveryMode);
  y = field(doc, y, 'Entrega comprometida', model.requestedDate);
  y = rule(doc, y + 3);
  y = field(doc, y, 'Cliente', model.customer);
  y = field(doc, y, 'NIT/CI', model.taxId);
  y = field(doc, y, 'Teléfono', model.phone);
  y = field(doc, y, 'Domicilio', model.address);
  y = field(doc, y, 'Zona', model.zone);
  y = field(doc, y, 'Condición', model.paymentCondition);
  y = rule(doc, y + 3);
  doc.font(ICAR_REPORT_THEME.fonts.bold).fontSize(7.5).text('PRODUCTOS', MARGIN, y, { width: CONTENT_WIDTH, align: 'center' });
  y = doc.y + 4;
  model.items.forEach((item, index) => { y = drawItem(doc, item, index + 1, y); });
  y = rule(doc, y + 1);
  y = totalLine(doc, y, 'Líneas de producto', String(model.items.length));
  y = totalLine(doc, y, 'IMPORTE ENTREGADO', money(model.total), true);
  y = rule(doc, y + 3);
  y = field(doc, y, 'Resultado', model.result);
  y = field(doc, y, 'Responsable', model.responsible);
  y = field(doc, y, 'Cod-Venta', model.saleCode);
  y = field(doc, y, 'Vencimiento', model.dueDate);
  y = field(doc, y, 'Observación', model.observation);
  y = rule(doc, y + 3);
  doc.font(ICAR_REPORT_THEME.fonts.regular).fontSize(7).text('RECIBÍ CONFORME', MARGIN, y, { width: CONTENT_WIDTH, align: 'center' });
  y = doc.y + 24;
  doc.moveTo(MARGIN + 28, y).lineTo(PAGE_WIDTH - MARGIN - 28, y).lineWidth(0.6).strokeColor(ICAR_REPORT_THEME.thermal.ink).stroke();
  doc.fontSize(6.5).text('Firma / sello del cliente', MARGIN, y + 3, { width: CONTENT_WIDTH, align: 'center' });
  y = doc.y + 5;
  doc.fontSize(6.3).text(`Generado por ${model.generatedBy}`, MARGIN, y, { width: CONTENT_WIDTH, align: 'center' });
  doc.text(dateTime(model.generatedAt), MARGIN, doc.y + 1, { width: CONTENT_WIDTH, align: 'center' });
  doc.font(ICAR_REPORT_THEME.fonts.bold).fontSize(6.2).text('DOCUMENTO INTERNO - NO CONSTITUYE FACTURA', MARGIN, doc.y + 4, { width: CONTENT_WIDTH, align: 'center' });
}

function drawItem(doc: PDFKit.PDFDocument, item: ThermalDeliveryTicketItem, index: number, y: number): number {
  doc.font(ICAR_REPORT_THEME.fonts.bold).fontSize(7.4).text(`${index}. [${item.code}] ${item.description}`, MARGIN, y, { width: CONTENT_WIDTH });
  y = doc.y + 1;
  doc.font(ICAR_REPORT_THEME.fonts.regular).fontSize(6.7).text(item.presentation, MARGIN, y, { width: CONTENT_WIDTH });
  y = doc.y + 2;
  doc.fontSize(6.8).text(`${quantity(item.delivered)} ${item.unit} x ${money(item.unitPrice)}`, MARGIN, y, { width: CONTENT_WIDTH * 0.65 });
  doc.font(ICAR_REPORT_THEME.fonts.bold).text(money(item.subtotal), MARGIN + CONTENT_WIDTH * 0.65, y, { width: CONTENT_WIDTH * 0.35, align: 'right' });
  y = Math.max(doc.y, y + 9);
  if (item.returned > 0) {
    doc.font(ICAR_REPORT_THEME.fonts.regular).fontSize(6.4).text(`Preparado: ${quantity(item.prepared)} | Retorna: ${quantity(item.returned)}`, MARGIN, y, { width: CONTENT_WIDTH });
    y = doc.y;
  }
  return rule(doc, y + 4, ICAR_REPORT_THEME.thermal.separator);
}

function field(doc: PDFKit.PDFDocument, y: number, label: string, value: string): number {
  doc.font(ICAR_REPORT_THEME.fonts.bold).fontSize(6.8).text(`${label}:`, MARGIN, y, { width: 62 });
  const labelBottom = doc.y;
  doc.font(ICAR_REPORT_THEME.fonts.regular).text(value, MARGIN + 62, y, { width: CONTENT_WIDTH - 62 });
  return Math.max(labelBottom, doc.y, y + 8) + 2;
}

function totalLine(doc: PDFKit.PDFDocument, y: number, label: string, value: string, prominent = false): number {
  doc.font(ICAR_REPORT_THEME.fonts.bold).fontSize(prominent ? 8.5 : 7).text(label, MARGIN, y, { width: CONTENT_WIDTH * 0.62 });
  doc.text(value, MARGIN + CONTENT_WIDTH * 0.62, y, { width: CONTENT_WIDTH * 0.38, align: 'right' });
  return doc.y + 3;
}

function rule(doc: PDFKit.PDFDocument, y: number, color: string = ICAR_REPORT_THEME.thermal.ink): number {
  doc.save().dash(2, { space: 2 }).moveTo(MARGIN, y).lineTo(PAGE_WIDTH - MARGIN, y).lineWidth(0.5).strokeColor(color).stroke().restore();
  return y + 5;
}

function ticketHeight(doc: PDFKit.PDFDocument, model: ThermalDeliveryTicketModel): number {
  const wrapped = [model.route, model.customer, model.address, model.observation, ...model.items.flatMap((item) => [item.description, item.presentation])];
  doc.font(ICAR_REPORT_THEME.fonts.regular).fontSize(7);
  const wrapHeight = wrapped.reduce((sum, value) => sum + doc.heightOfString(value, { width: CONTENT_WIDTH - 62 }), 0);
  const itemBase = model.items.reduce((sum, item) => sum + 33 + (item.returned > 0 ? 9 : 0), 0);
  return Math.max(500, 385 + wrapHeight + itemBase);
}

function quantity(value: number): string { return new Intl.NumberFormat('es-BO', { minimumFractionDigits: 0, maximumFractionDigits: 3 }).format(value); }
function money(value: number): string { return `Bs ${new Intl.NumberFormat('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}`; }
function dateTime(value: Date): string { return new Intl.DateTimeFormat('es-BO', { timeZone: 'America/La_Paz', dateStyle: 'short', timeStyle: 'short' }).format(value); }
