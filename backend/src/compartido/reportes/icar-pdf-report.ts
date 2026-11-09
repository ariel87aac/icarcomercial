import { ICAR_REPORT_THEME, ICAR_INK_SAVING_COLORS } from './icar-report-theme';
import { existsSync } from 'node:fs';
import { IcarReportColumn, IcarReportOptions, IcarReportRow, IcarReportValue } from './icar-report.types';

const PDFDocument = require('pdfkit') as typeof import('pdfkit');

interface PdfStyle {
  colors: { [Key in keyof typeof ICAR_REPORT_THEME.colors]: string };
  inkSaving: boolean;
}
const MARGIN = ICAR_REPORT_THEME.letter.margin;

function compactPage(doc: PDFKit.PDFDocument): boolean { return doc.page.width < 700; }
function contentBottom(doc: PDFKit.PDFDocument): number { return doc.page.height - 60; }

function drawHeader(doc: PDFKit.PDFDocument, options: IcarReportOptions, compact: boolean, style: PdfStyle): number {
  const COLORS = style.colors;
  if (style.inkSaving) return drawInkSavingHeader(doc, options, compact);
  doc.rect(0, 0, doc.page.width, 82).fill(COLORS.darkBlue);
  doc.rect(0, 0, doc.page.width, 5).fill(COLORS.red);
  doc.roundedRect(MARGIN, 15, 58, 56, 7).fill(COLORS.white);
  if (existsSync(options.logoPath)) doc.image(options.logoPath, MARGIN + 2, 17, { fit: [54, 52] });
  const portrait = compactPage(doc);
  doc.fillColor(COLORS.white).font(ICAR_REPORT_THEME.fonts.bold).fontSize(compact ? 14 : portrait ? 15 : 18)
    .text(options.title, 104, 21, { width: doc.page.width - 284, lineBreak: false, ellipsis: true });
  doc.font(ICAR_REPORT_THEME.fonts.regular).fontSize(8.5)
    .text(ICAR_REPORT_THEME.brand.company, 104, 47, { width: portrait ? 250 : 350, lineBreak: false });
  doc.font(ICAR_REPORT_THEME.fonts.bold).fontSize(8)
    .text(options.code, doc.page.width - 170, 26, { width: 138, align: 'right', lineBreak: false });
  doc.font(ICAR_REPORT_THEME.fonts.regular).fontSize(7.5)
    .text(compact ? 'Continuación' : options.periodLabel, doc.page.width - 250, 47, { width: 218, align: 'right', lineBreak: false });
  return 94;
}

function drawContext(doc: PDFKit.PDFDocument, options: IcarReportOptions, y: number, style: PdfStyle): number {
  const COLORS = style.colors;
  const contextX = compactPage(doc) ? 284 : 300;
  doc.fillColor(COLORS.text).font(ICAR_REPORT_THEME.fonts.bold).fontSize(8).text('PERÍODO', MARGIN, y);
  doc.fillColor(COLORS.muted).font(ICAR_REPORT_THEME.fonts.regular).text(options.periodLabel, MARGIN + 52, y, { width: contextX - MARGIN - 62, lineBreak: false, ellipsis: true });
  doc.fillColor(COLORS.text).font(ICAR_REPORT_THEME.fonts.bold).text((options.contextLabel ?? 'ÁREAS').toUpperCase(), contextX, y);
  doc.fillColor(COLORS.muted).font(ICAR_REPORT_THEME.fonts.regular).text(options.filterLabel, contextX + 50, y, { width: doc.page.width - contextX - MARGIN - 50, lineBreak: false, ellipsis: true });
  const metricY = y + 22;
  const gap = 10;
  const width = (doc.page.width - MARGIN * 2 - gap * Math.max(options.metrics.length - 1, 0)) / Math.max(options.metrics.length, 1);
  options.metrics.forEach((metric, index) => {
    const x = MARGIN + index * (width + gap);
    if (!style.inkSaving) doc.roundedRect(x, metricY, width, 42, 6).fillAndStroke(COLORS.lightBlue, COLORS.metricBorder);
    else doc.moveTo(x, metricY + 42).lineTo(x + width, metricY + 42).strokeColor(COLORS.border).lineWidth(0.4).stroke();
    doc.fillColor(COLORS.muted).font(ICAR_REPORT_THEME.fonts.bold).fontSize(6.5).text(metric.label.toUpperCase(), x + 10, metricY + 8, { width: width - 20 });
    doc.fillColor(COLORS.darkBlue).font(ICAR_REPORT_THEME.fonts.bold).fontSize(14).text(String(metric.value), x + 10, metricY + 20, { width: width - 20 });
  });
  return metricY + 55;
}

function drawTableHeader(doc: PDFKit.PDFDocument, columns: IcarReportColumn[], y: number, style: PdfStyle): number {
  const COLORS = style.colors;
  let x = MARGIN;
  const tableWidth = columns.reduce((sum, column) => sum + column.width, 0);
  if (!style.inkSaving) doc.rect(MARGIN, y, tableWidth, 24).fill(COLORS.blue);
  else {
    doc.moveTo(MARGIN, y).lineTo(MARGIN + tableWidth, y).strokeColor(COLORS.text).lineWidth(0.6).stroke();
    doc.moveTo(MARGIN, y + 24).lineTo(MARGIN + tableWidth, y + 24).stroke();
  }
  for (const column of columns) {
    const padding = compactPage(doc) ? 3 : 4;
    doc.fillColor(style.inkSaving ? COLORS.text : COLORS.white).font(ICAR_REPORT_THEME.fonts.bold).fontSize(compactPage(doc) ? 5.4 : 6.2)
      .text(column.label.toUpperCase(), x + padding, y + 8, { width: column.width - padding * 2, align: column.align ?? 'left', lineBreak: false, ellipsis: true });
    x += column.width;
  }
  return y + 24;
}

function rowHeight(doc: PDFKit.PDFDocument, columns: IcarReportColumn[], row: IcarReportRow, maximum = 36): number {
  const padding = compactPage(doc) ? 3 : 4;
  doc.font(ICAR_REPORT_THEME.fonts.regular).fontSize(compactPage(doc) ? 5.8 : 6.8);
  const height = columns.reduce((maximum, column) => {
    const text = displayValue(row.values[column.key]);
    return Math.max(maximum, doc.heightOfString(text, { width: column.width - padding * 2, align: column.align ?? 'left' }) + 9);
  }, 21);
  return Math.min(Math.max(height, 21), maximum);
}

function drawRow(doc: PDFKit.PDFDocument, columns: IcarReportColumn[], row: IcarReportRow, y: number, alternate: boolean, maximum: number | undefined, style: PdfStyle): number {
  const COLORS = style.colors;
  const height = rowHeight(doc, columns, row, maximum);
  if (alternate && !style.inkSaving) doc.rect(MARGIN, y, columns.reduce((sum, column) => sum + column.width, 0), height).fill(COLORS.alternate);
  let x = MARGIN;
  const padding = compactPage(doc) ? 3 : 4;
  for (const column of columns) {
    doc.fillColor(COLORS.text).font(column.key === 'quantity' ? ICAR_REPORT_THEME.fonts.bold : ICAR_REPORT_THEME.fonts.regular).fontSize(compactPage(doc) ? 5.8 : 6.8)
      .text(displayValue(row.values[column.key]), x + padding, y + 6, { width: column.width - padding * 2, height: height - 7, align: column.align ?? 'left', ellipsis: true });
    doc.moveTo(x, y + height).lineTo(x + column.width, y + height).strokeColor(COLORS.border).lineWidth(0.4).stroke();
    x += column.width;
  }
  return y + height;
}

function drawGroup(doc: PDFKit.PDFDocument, title: string, columns: IcarReportColumn[], y: number, groupLabel: string | undefined, style: PdfStyle): number {
  const COLORS = style.colors;
  groupLabel ??= 'ÁREA';
  const width = columns.reduce((sum, column) => sum + column.width, 0);
  if (!style.inkSaving) doc.rect(MARGIN, y, width, 20).fill(COLORS.group);
  doc.fillColor(COLORS.darkBlue).font(ICAR_REPORT_THEME.fonts.bold).fontSize(7.2)
    .text(`${groupLabel}: ${title}`, MARGIN + 7, y + 6, { width: width - 14, lineBreak: false, ellipsis: true });
  return y + 20;
}

export function createIcarPdfReport(options: IcarReportOptions): Promise<Buffer> {
  const style: PdfStyle = {
    inkSaving: options.pdfStyle !== 'corporate',
    colors: options.pdfStyle !== 'corporate' ? ICAR_INK_SAVING_COLORS : ICAR_REPORT_THEME.colors,
  };
  const COLORS = style.colors;
  const doc = new PDFDocument({ size: ICAR_REPORT_THEME.letter.size, layout: options.pdfLayout ?? 'landscape', margins: { top: 0, right: MARGIN, bottom: 30, left: MARGIN }, bufferPages: true, info: { Title: options.title, Author: 'ICAR' } });
  const chunks: Buffer[] = [];
  const result = new Promise<Buffer>((resolve, reject) => {
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
  let y = drawContext(doc, options, drawHeader(doc, options, false, style), style);
  y = drawTableHeader(doc, options.columns, y, style);
  let alternate = false;
  if (!options.groups.length) {
    const tableWidth = options.columns.reduce((sum, column) => sum + column.width, 0);
    doc.fillColor(COLORS.muted).font(ICAR_REPORT_THEME.fonts.regular).fontSize(9).text(options.emptyMessage ?? 'No existen entregas de Producción para los filtros seleccionados.', MARGIN, y + 22, { width: tableWidth, align: 'center' });
  }
  for (const [groupIndex, group] of options.groups.entries()) {
    if (options.pageBreakBetweenGroups && groupIndex > 0) {
      doc.addPage();
      y = drawTableHeader(doc, options.columns, drawHeader(doc, options, true, style), style);
    } else if (y + 44 > contentBottom(doc)) {
      doc.addPage();
      y = drawTableHeader(doc, options.columns, drawHeader(doc, options, true, style), style);
    }
    y = drawGroup(doc, group.title, options.columns, y, options.groupLabel, style);
    for (const row of group.rows) {
      const required = rowHeight(doc, options.columns, row, options.maxPdfRowHeight);
      if (y + required > contentBottom(doc)) {
        doc.addPage();
        y = drawTableHeader(doc, options.columns, drawHeader(doc, options, true, style), style);
        y = drawGroup(doc, `${group.title} (continuación)`, options.columns, y, options.groupLabel, style);
      }
      y = drawRow(doc, options.columns, row, y, alternate, options.maxPdfRowHeight, style);
      alternate = !alternate;
    }
  }
  const pages = doc.bufferedPageRange();
  for (let index = pages.start; index < pages.start + pages.count; index += 1) {
    doc.switchToPage(index);
    const footerLineY = doc.page.height - 46;
    const footerTextY = doc.page.height - 41;
    doc.moveTo(MARGIN, footerLineY).lineTo(doc.page.width - MARGIN, footerLineY).strokeColor(COLORS.footer).lineWidth(0.6).stroke();
    doc.fillColor(COLORS.muted).font(ICAR_REPORT_THEME.fonts.regular).fontSize(6.5)
      .text(`Generado por ${options.generatedBy} · ${options.generatedAt.toLocaleString('es-BO', { timeZone: 'America/La_Paz' })}`, MARGIN, footerTextY, { width: doc.page.width - 190, lineBreak: false });
    doc.text(`Página ${index - pages.start + 1} de ${pages.count}`, doc.page.width - 140, footerTextY, { width: 108, align: 'right', lineBreak: false });
  }
  doc.end();
  return result;
}

function displayValue(value: IcarReportValue): string {
  return value && typeof value === 'object' && !(value instanceof Date) && 'display' in value ? value.display : String(value ?? '');
}

function drawInkSavingHeader(doc: PDFKit.PDFDocument, options: IcarReportOptions, compact: boolean): number {
  const width = doc.page.width - MARGIN * 2;
  doc.fillColor('#000000').font(ICAR_REPORT_THEME.fonts.bold).fontSize(22)
    .text(ICAR_REPORT_THEME.brand.name, MARGIN, 23, { width: 70, lineBreak: false });
  doc.font(ICAR_REPORT_THEME.fonts.regular).fontSize(8)
    .text(ICAR_REPORT_THEME.brand.company, MARGIN + 84, 25, { width: width - 84, lineBreak: false });
  doc.font(ICAR_REPORT_THEME.fonts.bold).fontSize(compact ? 13 : 15)
    .text(options.title, MARGIN, 53, { width: width - 145, lineBreak: false, ellipsis: true });
  doc.fontSize(8).text(options.code, doc.page.width - MARGIN - 140, 57, { width: 140, align: 'right', lineBreak: false });
  doc.moveTo(MARGIN, 80).lineTo(doc.page.width - MARGIN, 80).strokeColor('#000000').lineWidth(0.6).stroke();
  return 94;
}
