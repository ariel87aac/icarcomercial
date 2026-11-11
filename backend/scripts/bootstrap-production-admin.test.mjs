import test from 'node:test';
import assert from 'node:assert/strict';
import { bootstrapSettings, createProductionAdmin, BootstrapError } from './bootstrap-production-admin.mjs';

const validEnvironment = {
  NODE_ENV: 'production', COMPOSE_PROJECT_NAME: 'icarcomercial', DATABASE_HOST: 'database',
  DATABASE_NAME: 'icar_comercial', DATABASE_USER: 'icar_app', DATABASE_PASSWORD: 'db-secret',
  ADMIN_BOOTSTRAP_CONFIRM: 'CREATE_ICAR_ADMIN', BOOTSTRAP_ADMIN_USERNAME: 'rooticar',
  BOOTSTRAP_ADMIN_EMAIL: 'admin@example.com', BOOTSTRAP_ADMIN_PASSWORD: 'A-long-unique-password-2026',
};

test('acepta credenciales de bootstrap solo con confirmación de producción y destino ICAR', () => {
  const settings = bootstrapSettings(validEnvironment);
  assert.equal(settings.username, 'rooticar');
  assert.equal(settings.email, 'admin@example.com');
  assert.equal(settings.password, validEnvironment.BOOTSTRAP_ADMIN_PASSWORD);
});

test('rechaza activación ausente, entorno no producción, destino distinto y contraseña débil', () => {
  for (const patch of [
    { ADMIN_BOOTSTRAP_CONFIRM: '' }, { NODE_ENV: 'development' },
    { COMPOSE_PROJECT_NAME: 'otro' }, { DATABASE_HOST: 'localhost' },
    { BOOTSTRAP_ADMIN_PASSWORD: 'weak' }, { BOOTSTRAP_ADMIN_EMAIL: 'inválido' },
  ]) {
    assert.throws(() => bootstrapSettings({ ...validEnvironment, ...patch }), BootstrapError);
  }
});

test('crea la primera cuenta y confirma auditoría dentro de la transacción', async () => {
  const statements = [];
  const client = { query: async (sql) => {
    statements.push(sql.trim().replace(/\s+/g, ' '));
    if (sql.includes('SELECT user_account.id')) return { rowCount: 0, rows: [] };
    if (sql.includes('SELECT id FROM usuarios')) return { rowCount: 0, rows: [] };
    if (sql.includes("SELECT id FROM roles WHERE name = 'ADMINISTRADOR'")) return { rowCount: 1, rows: [{ id: 'role-id' }] };
    if (sql.includes('INSERT INTO usuarios (')) return { rowCount: 1, rows: [{ id: 'user-id', nombre_usuario: 'rooticar' }] };
    return { rowCount: 1, rows: [] };
  } };
  const settings = bootstrapSettings(validEnvironment);
  const result = await createProductionAdmin(client, settings);
  assert.deepEqual(result, { id: 'user-id', username: 'rooticar' });
  assert.ok(statements[0] === 'BEGIN');
  assert.ok(statements.some((sql) => sql === 'COMMIT'));
  assert.ok(statements.some((sql) => sql.includes('BOOTSTRAP_ADMIN_PRODUCCION')));
  assert.ok(statements.some((sql) => sql.includes('INSERT INTO usuarios_roles')));
});

test('rechaza la segunda creación y revierte sin insertar otra cuenta', async () => {
  const statements = [];
  const client = { query: async (sql) => {
    statements.push(sql.trim());
    return sql.includes('SELECT user_account.id')
      ? { rowCount: 1, rows: [{ id: 'existing-admin' }] }
      : { rowCount: 0, rows: [] };
  } };
  await assert.rejects(createProductionAdmin(client, bootstrapSettings(validEnvironment)), /Ya existe una cuenta/);
  assert.ok(statements.some((sql) => sql === 'ROLLBACK'));
  assert.ok(!statements.some((sql) => sql.includes('INSERT INTO usuarios (')));
});

test('revierte si falta el rol administrador', async () => {
  const statements = [];
  const client = { query: async (sql) => {
    statements.push(sql.trim());
    if (sql.includes('SELECT user_account.id') || sql.includes('SELECT id FROM usuarios')) return { rowCount: 0, rows: [] };
    if (sql.includes("SELECT id FROM roles WHERE name = 'ADMINISTRADOR'")) return { rowCount: 0, rows: [] };
    return { rowCount: 0, rows: [] };
  } };
  await assert.rejects(createProductionAdmin(client, bootstrapSettings(validEnvironment)), /No existe el rol activo/);
  assert.ok(statements.some((sql) => sql === 'ROLLBACK'));
  assert.ok(!statements.some((sql) => sql.includes('INSERT INTO usuarios (')));
});

test('revierte la transacción si la base de datos falla durante la inserción', async () => {
  const statements = [];
  const client = { query: async (sql) => {
    statements.push(sql.trim());
    if (sql.includes('SELECT user_account.id') || sql.includes('SELECT id FROM usuarios')) return { rowCount: 0, rows: [] };
    if (sql.includes("SELECT id FROM roles WHERE name = 'ADMINISTRADOR'")) return { rowCount: 1, rows: [{ id: 'role-id' }] };
    if (sql.includes('INSERT INTO usuarios (')) throw new Error('database unavailable');
    return { rowCount: 0, rows: [] };
  } };
  await assert.rejects(createProductionAdmin(client, bootstrapSettings(validEnvironment)), /database unavailable/);
  assert.ok(statements.some((sql) => sql === 'ROLLBACK'));
  assert.ok(!statements.some((sql) => sql === 'COMMIT'));
});
