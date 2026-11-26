import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Snapshot inmutable: una corrección posterior debe incorporarse en otra migración.
export const catalogManifestSha256 = '944e03985c7887e72f1e5760117f6e9c81057d147b0b18a5bb5b8a52d21fb1ed';
export const catalogCustomerTypes = ['DISTRIBUIDOR', 'MAYORISTA', 'MINORISTA', 'PUBLICO'] as const;
type CustomerType = (typeof catalogCustomerTypes)[number];

export interface CatalogUnit {
  unitName: string;
  abbreviation: string;
  decimalScale: number;
  weightKg: number;
}

export interface CatalogSourceRow {
  sourceId: string;
  sheet: string;
  row: number;
  original: {
    name: string;
    category: string;
    line: string;
    content: string;
    packaging: string;
    priceCells: string[];
    prices: Record<CustomerType, number | null>;
  };
  productName: string;
  category: string;
  line: string;
  description: string;
  state: 'LISTO' | 'PENDIENTE' | 'EXCLUIDO';
  reason: string | null;
  presentation: (CatalogUnit & { description: string; conversionFactor: number }) | null;
  prices: Record<CustomerType, number | null>;
  priceMultiplier: number;
}

export interface CatalogManifest {
  sourceFile: string;
  sourceSha256: string;
  validFrom: string;
  formulaCount: number;
  baseUnit: string;
  rows: CatalogSourceRow[];
}

export function catalogProductKey(row: CatalogSourceRow): string {
  return JSON.stringify([row.category, row.line, row.productName]);
}

export function validateCatalogManifest(manifest: CatalogManifest): void {
  const sourceIds = new Set<string>();
  const presentationKeys = new Set<string>();
  for (const row of manifest.rows) {
    if (sourceIds.has(row.sourceId)) throw new Error(`Fila de origen repetida: ${row.sourceId}`);
    sourceIds.add(row.sourceId);
    if (row.state !== 'LISTO') {
      if (!row.reason || !['PENDIENTE', 'EXCLUIDO'].includes(row.state)) {
        throw new Error(`Estado de revisión inválido: ${row.sourceId}`);
      }
      continue;
    }
    const presentation = row.presentation;
    if (!row.category || !row.line || !row.productName || row.productName.length > 160 || !presentation) {
      throw new Error(`Producto incompleto: ${row.sourceId}`);
    }
    if (!presentation.description || presentation.description.length > 160 ||
        !presentation.unitName || presentation.unitName.length > 80 ||
        !presentation.abbreviation || presentation.abbreviation.length > 20 ||
        !Number.isFinite(presentation.weightKg) || presentation.weightKg <= 0 ||
        presentation.conversionFactor !== presentation.weightKg ||
        ![0, 3].includes(presentation.decimalScale)) {
      throw new Error(`Unidad, peso o conversión inválidos: ${row.sourceId}`);
    }
    const key = `${catalogProductKey(row)}:${presentation.description.toLocaleLowerCase('es')}`;
    if (presentationKeys.has(key)) throw new Error(`Presentación repetida: ${row.sourceId}`);
    presentationKeys.add(key);
    for (const type of catalogCustomerTypes) {
      const amount = row.prices[type];
      if (amount === null || !Number.isFinite(amount) || amount <= 0 ||
          Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001) {
        throw new Error(`Precio ${type} inválido: ${row.sourceId}`);
      }
      const sourceAmount = row.original.prices[type];
      if (![1, 5, 10].includes(row.priceMultiplier) || sourceAmount === null ||
          amount !== Math.round(sourceAmount * row.priceMultiplier * 100) / 100) {
        throw new Error(`El precio ${type} no coincide con la tarifa de origen: ${row.sourceId}`);
      }
    }
    if (row.prices.PUBLICO !== row.prices.MINORISTA) {
      throw new Error(`Minorista/Público no coincide con el encabezado de origen: ${row.sourceId}`);
    }
  }
  if (manifest.validFrom !== '2026-11-01' || manifest.baseUnit !== 'Kilogramo') {
    throw new Error('La vigencia o unidad base no coincide con la carga revisada');
  }
}

export function loadCatalogManifest(): CatalogManifest {
  const content = readFileSync(join(__dirname, '../../../assets/catalogos/lista-precios-2026-v3.json'));
  if (createHash('sha256').update(content).digest('hex') !== catalogManifestSha256) {
    throw new Error('El snapshot de catálogo 2026-v3 fue modificado. No ejecutar una carga distinta con la misma migración.');
  }
  const manifest = JSON.parse(content.toString('utf8')) as CatalogManifest;
  validateCatalogManifest(manifest);
  return manifest;
}
