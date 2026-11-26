import { describe, expect, it } from 'vitest';
import { catalogProductKey, loadCatalogManifest, validateCatalogManifest } from './manifest';

describe('Lista comercial 2026-v3', () => {
  it('conserva las tres categorías y separa datos completos, ambiguos y ocultos', () => {
    const manifest = loadCatalogManifest();
    expect(new Set(manifest.rows.map((row) => `${row.sheet}:${row.row}`)).size).toBe(122);
    expect(manifest.rows).toHaveLength(132);
    expect(manifest.rows.filter((row) => row.state === 'LISTO')).toHaveLength(129);
    expect(manifest.rows.filter((row) => row.state === 'PENDIENTE')).toHaveLength(0);
    expect(manifest.rows.filter((row) => row.state === 'EXCLUIDO').map((row) => row.sourceId))
      .toEqual(['PANADERIA:13', 'PANADERIA:14', 'PANADERIA:15']);
    expect(new Set(manifest.rows.map((row) => row.category)))
      .toEqual(new Set(['PANADERÍA', 'POLLO', 'CERDO']));
    expect(manifest.rows.filter((row) => row.state === 'PENDIENTE').every((row) => row.presentation === null)).toBe(true);
  });

  it('asigna precios por encabezado, incluyendo Minorista/Público y la columna corregida de Cerdo', () => {
    const rows = loadCatalogManifest().rows;
    expect(rows.find((row) => row.sourceId === 'PANADERIA:5')?.prices)
      .toEqual({ DISTRIBUIDOR: 9.5, MAYORISTA: 11, MINORISTA: 12.5, PUBLICO: 12.5 });
    expect(rows.find((row) => row.sourceId === 'POLLO:6')?.prices)
      .toEqual({ DISTRIBUIDOR: 9, MAYORISTA: 10.5, MINORISTA: 11.5, PUBLICO: 11.5 });
    expect(rows.find((row) => row.sourceId === 'CERDO:6')?.prices)
      .toEqual({ DISTRIBUIDOR: 43, MAYORISTA: 44.5, MINORISTA: 45.5, PUBLICO: 45.5 });
  });

  it('agrupa tamaños del mismo producto y conserva líneas y unidades de venta distintas', () => {
    const rows = loadCatalogManifest().rows;
    const get = (id: string) => rows.find((row) => row.sourceId === id)!;
    expect(catalogProductKey(get('CERDO:18'))).toBe(catalogProductKey(get('CERDO:19')));
    expect(catalogProductKey(get('CERDO:18'))).not.toBe(catalogProductKey(get('CERDO:37')));
    expect(catalogProductKey(get('POLLO:9'))).toBe(catalogProductKey(get('POLLO:10')));
    expect(get('POLLO:9').presentation?.description).toContain('12 unidades');
    expect(get('POLLO:18').presentation).toMatchObject({ weightKg: 0.2, conversionFactor: 0.2, decimalScale: 0 });
    expect(get('CERDO:42').presentation).toMatchObject({ weightKg: 1, conversionFactor: 1, decimalScale: 3 });
    expect(get('CERDO:42').line).toBe('REMANENTES');
    expect(get('CERDO:40').presentation).toMatchObject({ weightKg: 1, conversionFactor: 1, decimalScale: 3 });
    expect(get('CERDO:40').presentation?.description).toContain('aprox.');
    expect(get('CERDO:40').presentation?.description).toContain('venta por kg');
    expect(get('CERDO:40').prices.DISTRIBUIDOR).toBe(60);
    for (const id of ['PANADERIA:8', 'PANADERIA:9', 'PANADERIA:11', 'PANADERIA:12',
      'PANADERIA:21', 'PANADERIA:22', 'PANADERIA:24', 'PANADERIA:25', 'PANADERIA:26', 'CERDO:8', 'CERDO:11']) {
      expect(get(id).presentation).toMatchObject({ weightKg: 0.3, conversionFactor: 0.3, decimalScale: 0 });
      expect(get(id).presentation?.description).toContain('300 g');
    }
  });

  it('multiplica tarifas por kg solo para bolsas fijas y permite pesar las barras', () => {
    const rows = loadCatalogManifest().rows;
    const five = rows.find((row) => row.sourceId === 'POLLO:36:5kg')!;
    const ten = rows.find((row) => row.sourceId === 'POLLO:36:10kg')!;
    expect(five.prices.DISTRIBUIDOR).toBe(130);
    expect(ten.prices.DISTRIBUIDOR).toBe(260);
    expect(five.presentation).toMatchObject({ weightKg: 5, conversionFactor: 5, decimalScale: 0 });
    expect(ten.presentation).toMatchObject({ weightKg: 10, conversionFactor: 10, decimalScale: 0 });
    const bar = rows.find((row) => row.sourceId === 'POLLO:42')!;
    expect(bar.prices.DISTRIBUIDOR).toBe(27);
    expect(Number((3.8 * bar.prices.DISTRIBUIDOR!).toFixed(2))).toBe(102.6);
    five.prices.DISTRIBUIDOR = 26;
    expect(() => validateCatalogManifest({ ...loadCatalogManifest(), rows })).toThrow('no coincide con la tarifa de origen');
  });

  it('rechaza precios faltantes y pesos inventados en filas marcadas para carga', () => {
    const manifest = loadCatalogManifest();
    manifest.rows[0].prices.DISTRIBUIDOR = null;
    expect(() => validateCatalogManifest(manifest)).toThrow('Precio DISTRIBUIDOR inválido');
    manifest.rows[0].prices.DISTRIBUIDOR = 9.5;
    manifest.rows[0].presentation!.weightKg = 0;
    expect(() => validateCatalogManifest(manifest)).toThrow('Unidad, peso o conversión inválidos');
  });

  it('rechaza filas o presentaciones repetidas en el lote', () => {
    const manifest = loadCatalogManifest();
    manifest.rows.push({ ...manifest.rows[0] });
    expect(() => validateCatalogManifest(manifest)).toThrow('Fila de origen repetida');
    manifest.rows.at(-1)!.sourceId = 'PANADERIA:999';
    expect(() => validateCatalogManifest(manifest)).toThrow('Presentación repetida');
  });
});
