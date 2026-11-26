import { describe, expect, it } from "vitest";
import { ProductionReportFormat } from './production-report.dto';
import {
  ProductionConsolidationStatus,
  ProductionDetailStage,
} from "../dominio/production.enums";
import {
  buildProductionOrderReport,
  buildProductionOrderReportOptions,
  ProductionOrderReportRawRow,
} from "./production-order-report";

const rows: ProductionOrderReportRawRow[] = [
  orderRow({
    plannedQuantity: "10",
    preparedQuantity: "8",
    stage: ProductionDetailStage.IN_PROGRESS,
  }),
  orderRow({
    areaId: "area-2",
    areaName: "Cárnicos",
    categoryName: "Cerdo",
    productCode: 20,
    productName: "Jamón",
    unitAbbreviation: "KG",
    plannedQuantity: "4.5",
    preparedQuantity: "4.5",
    stage: ProductionDetailStage.COMPLETED,
  }),
];

describe("reporte por orden de Producción", () => {
  it("compara la cantidad solicitada a planta con la cantidad preparada", () => {
    const report = buildProductionOrderReport(
      rows,
      "Jefe de Producción",
      new Date("2026-11-02T16:00:00Z"),
    );
    expect(report.order).toMatchObject({
      code: 12,
      status: ProductionConsolidationStatus.IN_PROGRESS,
    });
    expect(report.groups[1].rows[0]).toMatchObject({
      requestedQuantity: "10",
      preparedQuantity: "8",
    });
    expect(report.metrics).toMatchObject({
      areaCount: 2,
      productCount: 2,
      completedCount: 1,
    });
    expect(report.metrics.quantityByUnit).toEqual([
      { unit: "BOL", requested: 10, prepared: 8 },
      { unit: "KG", requested: 4.5, prepared: 4.5 },
    ]);
  });

  it("genera la tabla institucional con valores numéricos para Excel", () => {
    const report = buildProductionOrderReport(
      rows,
      "Jefe de Producción",
      new Date("2026-11-02T16:00:00Z"),
    );
    const options = buildProductionOrderReportOptions(
      report,
      "/logo-no-existente.jpg",
      ProductionReportFormat.XLSX,
    );
    expect(options.title).toContain("OP-12");
    expect(options.groups.map((group) => group.title)).toEqual([
      "Cárnicos",
      "Panadería",
    ]);
    expect(options.groups[1].rows[0].values.requested).toEqual({
      display: "10",
      excel: 10,
    });
    expect(options.groups[1].rows[0].values.prepared).toEqual({
      display: "8",
      excel: 8,
    });
  });

  it('conserva los instantes y prioriza la entrega final sobre una recepción posterior', () => {
    const report = buildProductionOrderReport([orderRow({
      startedAt: '2026-11-02T11:15:00Z', completedAt: '2026-11-03T18:00:00Z',
      finalDeliveredAt: '2026-11-03T17:00:00Z', stage: ProductionDetailStage.COMPLETED,
      closedAt: '2026-11-03T18:05:00Z',
    })], 'Prueba', new Date('2026-11-04T00:00:00Z'));
    expect(report.order.createdAt).toBe('2026-11-02T03:30:00.000Z');
    expect(report.order.closedAt).toBe('2026-11-03T18:05:00.000Z');
    expect(report.groups[0].rows[0]).toMatchObject({ startedAt: '2026-11-02T11:15:00.000Z', completedAt: '2026-11-03T17:00:00.000Z' });
    expect(report.groups[0].rows[0].productionDuration).toEqual({ seconds: 107100, display: '29:45:00' });
    const options = buildProductionOrderReportOptions(report, '', ProductionReportFormat.XLSX);
    expect(options.metadata?.[0].value).toEqual({ display: '01/11/2026 23:30', excel: new Date('2026-11-01T23:30:00Z') });
    expect(options.groups[0].rows[0].values.completedAt).toEqual({ display: '03/11/2026 13:00', excel: new Date('2026-11-03T13:00:00Z') });
    expect(options.groups[0].rows[0].values.duration).toEqual({ display: '29:45:00', excel: 107100 / 86400 });
  });

  it('no presenta la cancelación como finalización de producción', () => {
    const report = buildProductionOrderReport([orderRow({ orderStatus: ProductionConsolidationStatus.CANCELLED,
      stage: ProductionDetailStage.CANCELLED, completedAt: '2026-11-03T18:00:00Z',
      closedAt: '2026-11-03T18:00:00Z', canceledAt: '2026-11-03T18:00:00Z',
    })], 'Prueba', new Date());
    expect(report.order.closedAt).toBeNull();
    expect(report.order.canceledAt).toBe('2026-11-03T18:00:00.000Z');
    expect(report.groups[0].rows[0].completedAt).toBeNull();
    expect(report.groups[0].rows[0].productionDuration).toEqual({ seconds: null, display: 'No aplica' });
    const options = buildProductionOrderReportOptions(report, '');
    expect(options.groups[0].rows[0].values.completedAt).toEqual({ display: 'No aplica', excel: 'No aplica' });
    expect(options.metadata?.[1].value).toEqual({ display: 'No aplica (cancelada)', excel: 'No aplica (cancelada)' });
  });

  it('distingue pendiente de ausencia de registro histórico sin inventar horas', () => {
    const report = buildProductionOrderReport([orderRow({}), orderRow({ stage: ProductionDetailStage.COMPLETED })], 'Prueba', new Date());
    expect(report.groups[0].rows.every(row => row.startedAt === null && row.completedAt === null)).toBe(true);
    const options = buildProductionOrderReportOptions(report, '');
    expect(options.groups[0].rows[0].values.startedAt).toMatchObject({ display: 'Sin iniciar' });
    expect(options.groups[0].rows[0].values.completedAt).toMatchObject({ display: 'Pendiente' });
    expect(options.groups[0].rows[1].values.completedAt).toMatchObject({ display: 'Sin registro' });
    expect(options.groups[0].rows[0].values.duration).toEqual({ display: 'Pendiente', excel: 'Pendiente' });
    expect(options.groups[0].rows[1].values.duration).toEqual({ display: 'Sin registro', excel: 'Sin registro' });
  });

  it('calcula segundos y duración cero, y evita tiempos negativos o sin inicio', () => {
    const startedAt = '2026-11-25T23:59:40Z';
    const report = buildProductionOrderReport([
      orderRow({ startedAt, finalDeliveredAt: '2026-11-26T00:00:10Z', stage: ProductionDetailStage.PENDING_RECEIPT }),
      orderRow({ startedAt, completedAt: startedAt, stage: ProductionDetailStage.COMPLETED }),
      orderRow({ startedAt, completedAt: '2026-11-25T23:00:00Z', stage: ProductionDetailStage.COMPLETED }),
      orderRow({ completedAt: startedAt, stage: ProductionDetailStage.COMPLETED }),
    ], 'Prueba', new Date());
    expect(report.groups[0].rows.map(row => row.productionDuration)).toEqual([
      { seconds: 30, display: '00:00:30' },
      { seconds: 0, display: '00:00:00' },
      { seconds: null, display: 'Revisar fechas' },
      { seconds: null, display: 'Sin registro' },
    ]);
    const pdf = buildProductionOrderReportOptions(report, '');
    expect(pdf.pdfLayout).toBe('portrait');
    expect(pdf.columns.reduce((sum, column) => sum + column.width, 0)).toBeLessThanOrEqual(548);
    const xlsx = buildProductionOrderReportOptions(report, '', ProductionReportFormat.XLSX);
    expect(xlsx.groups[0].rows[1].values.duration).toEqual({ display: '00:00:00', excel: 0 });
    expect(xlsx.columns.find(column => column.key === 'duration')?.excelNumberFormat).toBe('[h]:mm:ss');
  });
});

function orderRow(
  overrides: Partial<ProductionOrderReportRawRow>,
): ProductionOrderReportRawRow {
  return {
    orderId: "order-12",
    orderCode: 12,
    orderStatus: ProductionConsolidationStatus.IN_PROGRESS,
    deliveryDate: "2026-11-05",
    createdAt: '2026-11-02T03:30:00Z', closedAt: null, canceledAt: null,
    detailId: 'detail-1', startedAt: null, completedAt: null, finalDeliveredAt: null,
    areaId: "area-1",
    areaName: "Panadería",
    categoryName: "Panadería",
    productCode: 10,
    productName: "Pan molde",
    presentationDescription: "Bolsa 500 g",
    unitAbbreviation: "BOL",
    plannedQuantity: "1",
    preparedQuantity: "0",
    stage: ProductionDetailStage.PENDING,
    ...overrides,
  };
}
