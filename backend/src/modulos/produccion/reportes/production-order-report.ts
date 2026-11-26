import { isoInstant } from "./production-report-dates";
import { ProductionDuration, productionDuration } from './production-duration';
export { buildProductionOrderReportOptions } from "./production-order-report-options";
import {
  ProductionConsolidationStatus,
  ProductionDetailStage,
} from "../dominio/production.enums";

export interface ProductionOrderReportRawRow {
  orderId: string;
  orderCode: number | string;
  orderStatus: ProductionConsolidationStatus;
  deliveryDate: string | Date;
  createdAt: string | Date;
  closedAt: string | Date | null;
  canceledAt: string | Date | null;
  detailId: string;
  startedAt: string | Date | null;
  completedAt: string | Date | null;
  finalDeliveredAt: string | Date | null;
  areaId: string | null;
  areaName: string | null;
  categoryName: string | null;
  productCode: string | number;
  productName: string;
  presentationDescription: string | null;
  unitAbbreviation: string;
  plannedQuantity: string;
  preparedQuantity: string;
  stage: ProductionDetailStage;
}

export interface ProductionOrderReport {
  order: {
    id: string;
    code: number;
    status: ProductionConsolidationStatus;
    deliveryDate: string;
    createdAt: string | null;
    closedAt: string | null;
    canceledAt: string | null;
  };
  generatedAt: string;
  generatedBy: string;
  metrics: {
    areaCount: number;
    productCount: number;
    completedCount: number;
    quantityByUnit: Array<{
      unit: string;
      requested: number;
      prepared: number;
    }>;
  };
  groups: Array<{
    areaId: string | null;
    areaName: string;
    rows: Array<{
      detailId: string;
      startedAt: string | null;
      completedAt: string | null;
      productionDuration: ProductionDuration;
      categoryName: string | null;
      productCode: string;
      productName: string;
      presentationDescription: string | null;
      unitAbbreviation: string;
      requestedQuantity: string;
      preparedQuantity: string;
      stage: ProductionDetailStage;
    }>;
  }>;
}

export function buildProductionOrderReport(
  rows: ProductionOrderReportRawRow[],
  generatedBy: string,
  generatedAt: Date,
): ProductionOrderReport {
  const first = rows[0];
  const groups = new Map<string, ProductionOrderReport["groups"][number]>();
  const totals = new Map<string, { requested: number; prepared: number }>();
  let completedCount = 0;
  for (const row of rows) {
    const key = row.areaId ?? "none";
    const group = groups.get(key) ?? {
      areaId: row.areaId,
      areaName: row.areaName ?? "Sin área asignada",
      rows: [],
    };
    const startedAt = isoInstant(row.startedAt);
    const completedAt = row.stage === ProductionDetailStage.CANCELLED ? null : isoInstant(row.finalDeliveredAt ?? row.completedAt);
    group.rows.push({
      detailId: row.detailId,
      startedAt,
      completedAt,
      productionDuration: productionDuration(startedAt, completedAt, row.stage),
      categoryName: row.categoryName,
      productCode: String(row.productCode),
      productName: row.productName,
      presentationDescription: row.presentationDescription,
      unitAbbreviation: row.unitAbbreviation,
      requestedQuantity: row.plannedQuantity,
      preparedQuantity: row.preparedQuantity,
      stage: row.stage,
    });
    groups.set(key, group);
    const total = totals.get(row.unitAbbreviation) ?? {
      requested: 0,
      prepared: 0,
    };
    total.requested = round(total.requested + Number(row.plannedQuantity));
    total.prepared = round(total.prepared + Number(row.preparedQuantity));
    totals.set(row.unitAbbreviation, total);
    if (
      [
        ProductionDetailStage.COMPLETED,
        ProductionDetailStage.CLOSED_WITH_INCIDENT,
      ].includes(row.stage)
    ) {
      completedCount += 1;
    }
  }
  return {
    order: {
      id: first.orderId,
      code: Number(first.orderCode),
      status: first.orderStatus,
      deliveryDate: dateKey(first.deliveryDate),
      createdAt: isoInstant(first.createdAt),
      closedAt: first.orderStatus === ProductionConsolidationStatus.CANCELLED ? null : isoInstant(first.closedAt),
      canceledAt: isoInstant(first.canceledAt),
    },
    generatedAt: generatedAt.toISOString(),
    generatedBy,
    metrics: {
      areaCount: groups.size,
      productCount: rows.length,
      completedCount,
      quantityByUnit: [...totals].map(([unit, quantities]) => ({
        unit,
        ...quantities,
      })),
    },
    groups: [...groups.values()].sort((left, right) =>
      left.areaName.localeCompare(right.areaName, "es"),
    ),
  };
}

function dateKey(value: string | Date): string {
  if (typeof value === "string") return value.slice(0, 10);
  return [
    value.getUTCFullYear(),
    String(value.getUTCMonth() + 1).padStart(2, "0"),
    String(value.getUTCDate()).padStart(2, "0"),
  ].join("-");
}

function round(value: number): number { return Math.round((Number.isFinite(value) ? value : 0) * 1_000_000) / 1_000_000; }
