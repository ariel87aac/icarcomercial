import { MigrationInterface, QueryRunner } from 'typeorm';
import {
  CatalogUnit,
  catalogCustomerTypes,
  catalogManifestSha256,
  catalogProductKey,
  loadCatalogManifest,
} from '../catalogo-2026-v3/manifest';

type NamedTable = 'categorias_producto' | 'lineas_productivas';

export class ImportProductList2026V31720000061000 implements MigrationInterface {
  name = 'ImportProductList2026V31720000061000';

  async up(queryRunner: QueryRunner): Promise<void> {
    if (!queryRunner.isTransactionActive) {
      throw new Error('La carga del catálogo requiere una transacción. Use migration:run sin --transaction none.');
    }
    const manifest = loadCatalogManifest();
    const ready = manifest.rows.filter((row) => row.state === 'LISTO');
    const visible = manifest.rows.filter((row) => row.state !== 'EXCLUIDO');
    await queryRunner.query(`LOCK TABLE categorias_producto, lineas_productivas, unidades_medida,
      productos, presentaciones_producto, precios_producto IN SHARE ROW EXCLUSIVE MODE`);
    const [existing]: Array<{ present: boolean }> = await queryRunner.query(`
      SELECT EXISTS (SELECT 1 FROM productos) OR EXISTS (SELECT 1 FROM presentaciones_producto)
        OR EXISTS (SELECT 1 FROM precios_producto) AS present`);
    if (existing.present) {
      throw new Error('La carga inicial 2026-v3 requiere productos, presentaciones y precios vacíos. '
        + 'No se sobrescribió ningún dato. Revise el catálogo existente antes de preparar otra importación.');
    }

    const categories = new Map<string, string>();
    const lines = new Map<string, string>();
    for (const name of new Set(visible.map((row) => row.category))) {
      categories.set(name, await this.namedCatalog(queryRunner, 'categorias_producto', name));
    }
    for (const name of new Set(visible.map((row) => row.line))) {
      lines.set(name, await this.namedCatalog(queryRunner, 'lineas_productivas', name));
    }
    const baseUnitId = await this.unit(queryRunner, {
      unitName: 'Kilogramo', abbreviation: 'kg', decimalScale: 3, weightKg: 1,
    });
    const units = new Map<string, string>([['kg', baseUnitId]]);
    const products = new Map<string, string>();
    const provenance: Array<{ sourceId: string; productId: string; presentationId: string }> = [];

    for (const row of ready) {
      const presentation = row.presentation!;
      const key = catalogProductKey(row);
      let productId = products.get(key);
      if (!productId) {
        const [created]: Array<{ id: string }> = await queryRunner.query(`
          INSERT INTO productos (nombre, categoria_id, linea_productiva_id, unidad_base_id)
          VALUES ($1, $2, $3, $4) RETURNING id`,
        [row.productName, categories.get(row.category), lines.get(row.line), baseUnitId]);
        productId = created.id;
        products.set(key, productId);
      }
      let unitId = units.get(presentation.abbreviation);
      if (!unitId) {
        unitId = await this.unit(queryRunner, presentation);
        units.set(presentation.abbreviation, unitId);
      }
      const [created]: Array<{ id: string }> = await queryRunner.query(`
        INSERT INTO presentaciones_producto (producto_id, unidad_id, descripcion, factor_conversion, peso_kg)
        VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [productId, unitId, presentation.description,
        presentation.conversionFactor.toFixed(4), presentation.weightKg.toFixed(6)]);
      for (const type of catalogCustomerTypes) {
        await queryRunner.query(`INSERT INTO precios_producto
          (presentacion_id, tipo_cliente, importe, vigente_desde, vigente_hasta)
          VALUES ($1, $2, $3, $4, NULL)`,
        [created.id, type, row.prices[type]!.toFixed(2), manifest.validFrom]);
      }
      provenance.push({ sourceId: row.sourceId, productId, presentationId: created.id });
    }

    const summary = {
      migration: this.name,
      sourceFile: manifest.sourceFile,
      sourceSha256: manifest.sourceSha256,
      manifestSha256: catalogManifestSha256,
      validFrom: manifest.validFrom,
      categories: categories.size,
      lines: lines.size,
      units: units.size,
      products: products.size,
      presentations: provenance.length,
      prices: provenance.length * catalogCustomerTypes.length,
      pending: manifest.rows.filter((row) => row.state === 'PENDIENTE')
        .map(({ sourceId, reason }) => ({ sourceId, reason })),
      excluded: manifest.rows.filter((row) => row.state === 'EXCLUIDO')
        .map(({ sourceId, reason }) => ({ sourceId, reason })),
      provenance,
    };
    await queryRunner.query(`INSERT INTO eventos_auditoria (modulo, accion, entidad, resultado, metadatos)
      VALUES ('catalog', 'IMPORTAR_CATALOGO_2026_V3', 'productos', 'EXITOSO', $1::jsonb)`,
    [JSON.stringify(summary)]);
    console.log(`Catálogo 2026-v3: ${summary.products} productos, ${summary.presentations} presentaciones, `
      + `${summary.prices} precios. Pendientes: ${summary.pending.length}; excluidas: ${summary.excluded.length}.`);
  }

  async down(): Promise<void> {
    throw new Error('La carga comercial 2026-v3 no elimina datos mediante migration:revert. '
      + 'Use una migración correctiva; para recuperación integral, revise y pruebe el respaldo anterior.');
  }

  private async namedCatalog(queryRunner: QueryRunner, table: NamedTable, name: string): Promise<string> {
    const rows: Array<{ id: string; status: string }> = await queryRunner.query(
      `SELECT id, status FROM ${table} WHERE lower(nombre) = lower($1)`, [name]);
    if (rows.length) {
      if (rows[0].status !== 'ACTIVO') throw new Error(`El registro ${table}: ${name} existe inactivo`);
      return rows[0].id;
    }
    const [created]: Array<{ id: string }> = await queryRunner.query(
      `INSERT INTO ${table} (nombre) VALUES ($1) RETURNING id`, [name]);
    return created.id;
  }

  private async unit(queryRunner: QueryRunner, expected: CatalogUnit): Promise<string> {
    const rows: Array<{
      id: string; nombre: string; abreviatura: string;
      precision_decimal: number; factor_kg: string | null; status: string;
    }> = await queryRunner.query(`SELECT id, nombre, abreviatura, precision_decimal, factor_kg, status FROM unidades_medida
      WHERE lower(nombre) = lower($1) OR lower(abreviatura) = lower($2)`,
    [expected.unitName, expected.abbreviation]);
    if (rows.length) {
      const unit = rows[0];
      if (rows.length !== 1 || unit.nombre.toLowerCase() !== expected.unitName.toLowerCase() ||
          unit.abreviatura.toLowerCase() !== expected.abbreviation.toLowerCase() ||
          unit.precision_decimal !== expected.decimalScale || unit.status !== 'ACTIVO' ||
          unit.factor_kg === null || Number(unit.factor_kg) !== expected.weightKg) {
        throw new Error(`La unidad ${expected.unitName} / ${expected.abbreviation} ya existe con otra configuración. `
          + 'La importación no cambia sus equivalencias.');
      }
      return unit.id;
    }
    const [created]: Array<{ id: string }> = await queryRunner.query(`INSERT INTO unidades_medida
      (nombre, abreviatura, precision_decimal, factor_kg) VALUES ($1, $2, $3, $4) RETURNING id`,
    [expected.unitName, expected.abbreviation, expected.decimalScale, expected.weightKg.toFixed(6)]);
    return created.id;
  }
}
