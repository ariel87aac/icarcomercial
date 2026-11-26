import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

assert.equal(process.env.DATABASE_NAME, 'icar_workflow_validation');
assert.equal(process.env.DATABASE_USER, 'icar_acceptance');
assert.equal(process.env.NOTIFICATION_WORKER_ENABLED, 'false');
assert.equal(process.env.ACCEPTANCE_BASE_URL, 'http://127.0.0.1:3000');
const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
execFileSync(process.execPath, [path.join(base, 'scripts/order-workflow.acceptance.mjs')], { stdio: 'inherit' });
const require = createRequire(import.meta.url);
require('reflect-metadata');
const { DataSource } = require('typeorm');
const { OrderChangeRequestsService } = require(path.join(base, 'dist/modulos/seguimiento-mensajeria/order-change-requests.service.js'));
const ds = new DataSource({ type: 'postgres', host: process.env.DATABASE_HOST,
  port: Number(process.env.DATABASE_PORT), database: process.env.DATABASE_NAME,
  username: process.env.DATABASE_USER, password: process.env.DATABASE_PASSWORD,
  entities: [path.join(base, 'dist/**/*.entity.js')], synchronize: false });
await ds.initialize();
let cookie = '';
let checks = 0;
const pass = label => console.log(`✓ SOL-${++checks} ${label}`);
async function http(url, body, expected = body ? 201 : 200, session = cookie) {
  const response = await fetch(`${process.env.ACCEPTANCE_BASE_URL}/api${url}`, {
    method: body ? 'POST' : 'GET', headers: { cookie: session, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json();
  assert.equal(response.status, expected, `${url}: ${JSON.stringify(data)}`);
  return data;
}
async function login(identifier, password) {
  const response = await fetch(`${process.env.ACCEPTANCE_BASE_URL}/api/auth/login`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ identifier, password }),
  });
  assert.equal(response.status, 200);
  return response.headers.getSetCookie().map(value => value.split(';')[0]).join('; ');
}
try {
  cookie = await login(process.env.INITIAL_ADMIN_EMAIL, process.env.INITIAL_ADMIN_PASSWORD);
  const [actor] = await ds.query("SELECT id, nombre AS name FROM usuarios WHERE nombre_usuario='admin'");
  const [order] = await ds.query('SELECT pedido_id AS id FROM solicitudes_cambio_pedido LIMIT 1');
  const orderBefore = JSON.stringify(await ds.query('SELECT * FROM pedidos WHERE id=$1', [order.id]));
  const channelBefore = JSON.stringify(await ds.query('SELECT * FROM configuraciones_canal ORDER BY id'));
  const [attemptsBefore] = await ds.query('SELECT count(*)::int AS total FROM notificaciones_intentos');
  const fixtures = await ds.query(`INSERT INTO solicitudes_cambio_pedido (pedido_id,mensaje)
    SELECT $1, 'BANDEJA-AISLADA ' || n FROM generate_series(1,210) n RETURNING id`, [order.id]);
  const page = await http('/order-change-requests/page?search=BANDEJA-AISLADA&limit=100');
  assert.equal(page.data.length, 100);
  assert.equal(page.meta.total, 210);
  assert.deepEqual(page.summary, { total: 210, pending: 210, resolved: 0 });
  const last = await http('/order-change-requests/page?search=BANDEJA-AISLADA&limit=100&page=3');
  assert.equal(last.data.length, 10);
  assert(last.data.every(row => !page.data.some(first => first.id === row.id)));
  pass('paginación permite consultar más de 200 solicitudes sin duplicar filas');
  const literal = await ds.query(`INSERT INTO solicitudes_cambio_pedido (pedido_id,mensaje) VALUES ($1,'LITERAL 50%_pedido') RETURNING id`, [order.id]);
  assert.equal((await http('/order-change-requests/page?search=50%25_')).meta.total, 1);
  assert.equal((await http('/order-change-requests/page?search=sin-coincidencias')).meta.total, 0);
  pass('búsqueda respeta caracteres literales y devuelve una vista vacía coherente');
  await http('/order-change-requests/page?status=INVALIDO', undefined, 400);
  await http('/order-change-requests/page?limit=101', undefined, 400);
  await http('/order-change-requests/no-es-uuid', undefined, 400);
  await http('/order-change-requests/00000000-0000-4000-8000-000000000000', undefined, 404);
  await http(`/order-change-requests/${fixtures[0].id}/resolve`, { response: '     ' }, 400);
  pass('valida filtros, identificadores y respuestas antes de modificar datos');
  const [concurrentFixture] = await ds.query(`INSERT INTO solicitudes_cambio_pedido (pedido_id,mensaje)
    VALUES ($1,'BANDEJA-AISLADA concurrencia') RETURNING id`, [order.id]);
  const id = concurrentFixture.id;
  const concurrent = await Promise.all(['Primera respuesta', 'Segunda respuesta'].map(response =>
    fetch(`${process.env.ACCEPTANCE_BASE_URL}/api/order-change-requests/${id}/resolve`, {
      method: 'POST', headers: { cookie, 'content-type': 'application/json' }, body: JSON.stringify({ response: `  ${response}  ` }),
    })));
  assert.deepEqual(concurrent.map(r => r.status).sort(), [201, 409]);
  const detail = await http(`/order-change-requests/${id}`);
  assert.equal(detail.status, 'RESUELTA');
  assert.equal(detail.response, detail.response.trim());
  assert.equal(detail.resolvedByName, actor.name);
  assert(detail.resolvedAt);
  const audit = await ds.query("SELECT * FROM eventos_auditoria WHERE entidad_id=$1 AND accion='RESOLVER_SOLICITUD_CAMBIO'", [id]);
  assert.equal(audit.length, 1);
  pass('dos resoluciones simultáneas guardan una sola respuesta, responsable y auditoría');
  const resolved = await http('/order-change-requests/page?search=BANDEJA-AISLADA&status=RESUELTA');
  assert.equal(resolved.meta.total, 1);
  assert.deepEqual(resolved.summary, { total: 211, pending: 210, resolved: 1 });
  assert.equal(resolved.data[0].id, id);
  assert.equal((await http('/order-change-requests')).length, 200);
  pass('filtros y totales distinguen estados y el contrato anterior se conserva');
  const rollbackId = literal[0].id;
  const failing = new OrderChangeRequestsService({ transaction: work => ds.transaction(manager => {
    const wrapped = Object.create(manager);
    wrapped.getRepository = entity => {
      const repository = manager.getRepository(entity);
      return { create: value => repository.create(value), save: () => { throw new Error('Fallo de auditoría simulado'); } };
    };
    return work(wrapped);
  }) });
  await assert.rejects(failing.resolve(rollbackId, 'Respuesta que debe revertirse', actor), /Fallo de auditoría simulado/);
  const pending = await http(`/order-change-requests/${rollbackId}`);
  assert.equal(pending.status, 'PENDIENTE');
  assert.equal(pending.response, null);
  assert.equal(pending.resolvedAt, null);
  pass('un fallo de auditoría revierte la resolución completa en PostgreSQL');
  const [driver] = await ds.query("SELECT nombre_usuario FROM usuarios WHERE nombre_usuario LIKE 'i4.driver.%' LIMIT 1");
  const driverCookie = await login(driver.nombre_usuario, 'Reparto1234!');
  await http('/order-change-requests/page', undefined, 403, driverCookie);
  await http(`/order-change-requests/${rollbackId}`, undefined, 403, driverCookie);
  await http(`/order-change-requests/${rollbackId}/resolve`, { response: 'No autorizado' }, 403, driverCookie);
  await http('/notifications/summary', undefined, 403, driverCookie);
  pass('el servidor exige permisos de consulta y gestión');
  const link = await http(`/orders/${order.id}/tracking-link`, { expiresAt: new Date(Date.now()+86400000).toISOString() });
  const token = link.url.split('/').at(-1);
  const publicView = await http(`/public/tracking/${token}`, undefined, 200, '');
  const visible = publicView.changeRequests.find(row => row.id === id);
  assert.equal(visible.response, detail.response);
  assert.equal(visible.status, 'RESUELTA');
  assert(visible.resolvedAt);
  assert.equal(JSON.stringify(await ds.query('SELECT * FROM pedidos WHERE id=$1', [order.id])), orderBefore);
  pass('el cliente ve la respuesta registrada sin alterar el pedido');
  const summary = await http('/notifications/summary');
  const [counts] = await ds.query(`SELECT count(*)::int AS total,
    count(*) FILTER (WHERE estado IN ('PENDIENTE','REINTENTO','PROCESANDO'))::int AS pending,
    count(*) FILTER (WHERE estado IN ('ENVIADO','ENTREGADO'))::int AS sent,
    count(*) FILTER (WHERE estado='FALLIDO')::int AS failed,
    count(*) FILTER (WHERE estado='OMITIDO')::int AS omitted FROM notificaciones`);
  assert.deepEqual(summary, counts);
  assert.equal(JSON.stringify(await ds.query('SELECT * FROM configuraciones_canal ORDER BY id')), channelBefore);
  assert.deepEqual((await ds.query('SELECT count(*)::int AS total FROM notificaciones_intentos'))[0], attemptsBefore);
  pass('supervisión cuenta todo el historial y atender solicitudes no genera envíos ni cambia el canal');
  console.log(`Aceptación de solicitudes aprobada: ${checks} casos, más el flujo integral de pedidos.`);
} finally {
  await ds.destroy();
}
