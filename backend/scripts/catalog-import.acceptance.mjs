import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

// Este archivo solo se ejecuta desde el contenedor descartable del ejecutor aislado.
assert.equal(process.env.NODE_ENV, 'test');
assert.equal(process.env.DATABASE_NAME, 'icar_catalog_import_validation');
assert.equal(process.env.DATABASE_HOST, 'database');
assert.equal(process.env.CATALOG_IMPORT_ISOLATED, 'true');
const require = createRequire(import.meta.url);
const { DataSource } = require('typeorm');
const base = require('../dist/base-datos/data-source').default;
const migrationName = 'ImportProductList2026V31720000061000';
const migrationFile = '1720000061000-import-product-list-2026-v3.js';
const { [migrationName]: Migration } = require(`../dist/base-datos/migraciones/${migrationFile}`);
const { loadCatalogManifest } = require('../dist/base-datos/catalogo-2026-v3/manifest');
const manifest = loadCatalogManifest();
const directory = '/app/dist/base-datos/migraciones';
const files = readdirSync(directory).filter((file) => file.endsWith('.js'));
assert(!files.some((file) => file.endsWith('.local.js')), 'No empaquetar migraciones locales');
const ds = new DataSource({ ...base.options,
  migrations: files.filter((file) => file !== migrationFile).map((file) => `${directory}/${file}`) });
let checks = 0;
const pass = (message) => console.log(`OK ${++checks}: ${message}`);
const count = async (table) => (await ds.query(`SELECT count(*)::int AS n FROM ${table}`))[0].n;
async function transaction(callback) {
  const runner = ds.createQueryRunner();
  await runner.connect();
  await runner.startTransaction();
  try { return await callback(runner); }
  finally { await runner.rollbackTransaction(); await runner.release(); }
}

try {
  await ds.initialize();
  await ds.runMigrations();
  assert.equal(await count('productos'), 0);
  const [category] = await ds.query(`INSERT INTO categorias_producto(nombre) VALUES ('PANADERÍA') RETURNING id`);
  const [kilogram] = await ds.query(`INSERT INTO unidades_medida(nombre,abreviatura,precision_decimal,factor_kg)
    VALUES ('Kilogramo','kg',3,1) RETURNING id`);

  await transaction(async (runner) => {
    await runner.query(`INSERT INTO lineas_productivas(nombre) VALUES ('PREEXISTENTE')`);
    await runner.query(`INSERT INTO productos(nombre,categoria_id,linea_productiva_id,unidad_base_id)
      SELECT 'Producto ajeno',$1,id,$2 FROM lineas_productivas WHERE nombre='PREEXISTENTE'`, [category.id, kilogram.id]);
    await assert.rejects(new Migration().up(runner), /requiere productos, presentaciones y precios vacíos/);
    assert.equal((await runner.query('SELECT nombre FROM productos'))[0].nombre, 'Producto ajeno');
    assert.equal((await runner.query('SELECT count(*)::int AS n FROM precios_producto'))[0].n, 0);
  });
  pass('rechaza una base con productos sin sobrescribir datos');

  const baselineAudit = await count('eventos_auditoria');
  const [conflictingUnit] = await ds.query(`INSERT INTO unidades_medida
    (nombre,abreviatura,precision_decimal,factor_kg) VALUES ('Sachet 500 g','sch500g',0,0.6) RETURNING id`);
  await assert.rejects(transaction(async (runner) => new Migration().up(runner)), /ya existe con otra configuración/);
  assert.equal(await count('productos'), 0);
  assert.equal(await count('categorias_producto'), 1);
  assert.equal(await count('lineas_productivas'), 0);
  assert.equal(await count('unidades_medida'), 2);
  assert.equal(await count('eventos_auditoria'), baselineAudit);
  assert.equal(Number((await ds.query('SELECT factor_kg FROM unidades_medida WHERE id=$1', [conflictingUnit.id]))[0].factor_kg), 0.6);
  await ds.query('DELETE FROM unidades_medida WHERE id=$1', [conflictingUnit.id]);
  pass('revierte realmente las inserciones previas cuando encuentra una unidad incompatible');

  await transaction(async (runner) => {
    await runner.query("UPDATE categorias_producto SET status='INACTIVO' WHERE id=$1", [category.id]);
    await assert.rejects(new Migration().up(runner), /existe inactivo/);
  });
  pass('conserva categorías inactivas y pide resolverlas antes de importar');
  const noTransaction = ds.createQueryRunner();
  await assert.rejects(new Migration().up(noTransaction), /requiere una transacción/);
  await noTransaction.release();
  pass('rechaza ejecución sin transacción');

  await ds.destroy();
  await base.initialize();
  const applied = await base.runMigrations();
  assert.deepEqual(applied.map((migration) => migration.name), [migrationName]);
  const [audit] = await base.query("SELECT metadatos FROM eventos_auditoria WHERE accion='IMPORTAR_CATALOGO_2026_V3'");
  assert(audit);
  const summary = audit.metadatos;
  assert.equal(summary.products, 91);
  assert.equal(summary.presentations, 129);
  assert.equal(summary.prices, 516);
  assert.equal(summary.pending.length, 0);
  assert.equal(summary.excluded.length, 3);
  assert.equal((await base.query('SELECT id FROM categorias_producto WHERE nombre=$1', ['PANADERÍA']))[0].id, category.id);
  assert.equal((await base.query('SELECT id FROM unidades_medida WHERE abreviatura=$1', ['kg']))[0].id, kilogram.id);
  pass('TypeORM aplica la carga con los conteos previstos y reutiliza maestros compatibles');

  for (const link of summary.provenance) {
    const source = manifest.rows.find((row) => row.sourceId === link.sourceId);
    assert.equal(source.state, 'LISTO');
    const [presentation] = await base.query(`SELECT p.nombre,c.nombre AS categoria,l.nombre AS linea,
      pr.descripcion,pr.factor_conversion,pr.peso_kg,u.factor_kg,u.precision_decimal
      FROM presentaciones_producto pr JOIN productos p ON p.id=pr.producto_id
      JOIN categorias_producto c ON c.id=p.categoria_id JOIN lineas_productivas l ON l.id=p.linea_productiva_id
      JOIN unidades_medida u ON u.id=pr.unidad_id WHERE pr.id=$1`, [link.presentationId]);
    assert.equal(presentation.nombre, source.productName);
    assert.equal(presentation.categoria, source.category);
    assert.equal(presentation.linea, source.line);
    assert.equal(presentation.descripcion, source.presentation.description);
    assert.equal(Number(presentation.factor_conversion), source.presentation.conversionFactor);
    assert.equal(Number(presentation.peso_kg), source.presentation.weightKg);
    assert.equal(Number(presentation.factor_kg), source.presentation.weightKg);
    assert.equal(presentation.precision_decimal, source.presentation.decimalScale);
    const prices = await base.query(`SELECT tipo_cliente,importe,vigente_desde::text,vigente_hasta,status
      FROM precios_producto WHERE presentacion_id=$1`, [link.presentationId]);
    assert.equal(prices.length, 4);
    for (const price of prices) {
      assert.equal(Number(price.importe), source.prices[price.tipo_cliente]);
      assert.equal(price.vigente_desde, '2026-11-01');
      assert.equal(price.vigente_hasta, null);
      assert.equal(price.status, 'ACTIVO');
    }
  }
  pass('reconcilia cada presentación y los cuatro precios con el origen, incluidos pesos y vigencia');
  const readyIds = new Set(summary.provenance.map((item) => item.sourceId));
  assert(manifest.rows.filter((row) => row.state !== 'LISTO').every((row) => !readyIds.has(row.sourceId)));
  for (const table of ['existencias', 'movimientos_inventario', 'pedidos', 'clientes', 'areas_produccion']) {
    assert.equal((await base.query(`SELECT count(*)::int AS n FROM ${table}`))[0].n, 0);
  }
  pass('no importa filas pendientes/ocultas ni inventa stock, pedidos, clientes o áreas');
  assert.equal((await base.runMigrations()).length, 0);
  assert.equal((await base.query("SELECT count(*)::int AS n FROM eventos_auditoria WHERE accion='IMPORTAR_CATALOGO_2026_V3'"))[0].n, 1);
  pass('repetir migration:run no duplica catálogo ni auditoría');
  await assert.rejects(base.undoLastMigration(), /no elimina datos/);
  assert.equal((await base.query('SELECT count(*)::int AS n FROM productos'))[0].n, 91);
  assert.equal((await base.query('SELECT count(*)::int AS n FROM migraciones WHERE name=$1', [migrationName]))[0].n, 1);
  pass('migration:revert no borra el catálogo ni pierde el registro de aplicación');
  await base.query(readFileSync(new URL('./catalog-import-verification.sql', import.meta.url), 'utf8'));
  pass('las consultas de verificación documentadas se ejecutan correctamente');
  console.log(`Aceptación del catálogo: ${checks} comprobaciones aprobadas.`);
} finally {
  if (ds.isInitialized) await ds.destroy();
  if (base.isInitialized) await base.destroy();
}
