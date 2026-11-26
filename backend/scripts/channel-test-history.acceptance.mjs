import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { verifyChannelTestHistoryMigration } from './channel-test-history-migration.acceptance.mjs';

// This suite only runs in the disposable database created by the isolated runner.
assert.equal(process.env.DATABASE_NAME, 'icar_workflow_validation');
assert.equal(process.env.DATABASE_USER, 'icar_acceptance');
assert.equal(process.env.NOTIFICATION_WORKER_ENABLED, 'false');
assert.equal(process.env.ACCEPTANCE_BASE_URL, 'http://127.0.0.1:3000');
const require = createRequire(import.meta.url);
require('reflect-metadata');
const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const load = name => require(path.join(base, 'dist', `${name}.js`));
const domain = name => load(`modulos/seguimiento-mensajeria/${name}`);
const { DataSource } = require('typeorm');
const { ConfigService } = require('@nestjs/config');
const { NotificationService } = domain('notification.service');
const { LimiteApiAdapter } = domain('limite-api.adapter');
const { ChannelTokenCipherService } = domain('channel-token-cipher.service');
const { NotificationDeliveryService } = domain('notification-delivery.service');
const { AuditService } = load('modulos/seguridad/auditoria/audit.service');
const { AuditEvent } = load('modulos/seguridad/auditoria/entidades/audit-event.entity');
const { User } = load('modulos/seguridad/usuarios/entidades/user.entity');
const ds = new DataSource({ type: 'postgres', host: process.env.DATABASE_HOST,
  port: Number(process.env.DATABASE_PORT), database: process.env.DATABASE_NAME,
  username: process.env.DATABASE_USER, password: process.env.DATABASE_PASSWORD,
  entities: [path.join(base, 'dist/**/*.entity.js')], synchronize: false });
await ds.initialize();
const config = new ConfigService(process.env);
const cipher = new ChannelTokenCipherService(config);
const repo = (file, name) => ds.getRepository(domain(`entidades/${file}`)[name]);
const channels = repo('channel-setting.entity', 'ChannelSetting');
const logs = repo('channel-test-log.entity', 'ChannelTestLog');
const notifications = new NotificationService(
  repo('notification.entity', 'Notification'), repo('notification-template.entity', 'NotificationTemplate'),
  repo('estimation-setting.entity', 'EstimationSetting'), channels, logs,
  repo('notification-attempt.entity', 'NotificationAttempt'), repo('notification-webhook.entity', 'NotificationWebhook'),
  ds, new AuditService(ds.getRepository(AuditEvent)), new LimiteApiAdapter(), cipher, config,
  new NotificationDeliveryService(ds));
const http = globalThis.fetch;
const results = [];
const pass = description => { results.push(description); console.log(`✓ PRUEBA-${results.length} ${description}`); };
const number = '59170000000';
let providerCalls = 0;
let respond;
// No provider request can leave this process. The runner also isolates its Docker network.
globalThis.fetch = async (url, options) => {
  assert.equal(url, 'https://127.0.0.1:9/messages');
  assert.deepEqual(JSON.parse(options.body), { number, body: 'Hola desde Icar' });
  providerCalls++;
  return respond();
};
const response = (body, status = 200) => () => new Response(JSON.stringify(body), { status });

try {
  const actor = await ds.getRepository(User).findOneByOrFail({ username: 'admin' });
  assert.equal(await channels.count(), 0, 'No ejecutar sobre una base con un canal existente');
  const channel = await channels.save(channels.create({ provider: 'LIMITEAPI',
    apiUrl: 'https://127.0.0.1:9/messages', encryptedToken: cipher.encrypt('credencial-ficticia'),
    tokenLast3: 'cia', enabledNumber: number, active: true, updatedById: actor.id,
    timeoutMs: 1000, maxRetries: 3, retryDelaySeconds: 60 }));
  const channelBefore = JSON.stringify(await ds.query('SELECT * FROM configuraciones_canal ORDER BY id'));
  const storedIds = [];
  async function verify(label, handler, expected, service = notifications, expectedCalls = 1) {
    respond = handler;
    const before = providerCalls;
    const result = await service.testChannel({ number, body: '  Hola desde Icar  ' }, actor);
    assert.equal(providerCalls - before, expectedCalls, 'Una prueba hace un único intento');
    const saved = await logs.findOneOrFail({ where: { id: result.id }, relations: { testedBy: true } });
    for (const [key, value] of Object.entries(expected)) {
      if (value instanceof RegExp) assert.match(saved[key], value);
      else assert.equal(saved[key], value);
    }
    assert.equal(saved.maskedRecipient, '•••••••0000');
    assert.equal(saved.testedBy.id, actor.id);
    assert(saved.occurredAt instanceof Date && saved.durationMs >= 0);
    assert.equal(saved.result, result.result);
    assert.equal(saved.error, result.error);
    assert(!JSON.stringify(saved.sanitizedResponse).includes('dato-secreto-ficticio'));
    const events = await ds.getRepository(AuditEvent).findBy({ entityId: result.id, action: 'PROBAR_CANAL' });
    assert.equal(events.length, 1, 'Cada prueba debe tener un solo evento de auditoría');
    assert.equal(events[0].result, saved.result);
    assert.equal(events[0].metadata.error, saved.error);
    assert.equal(JSON.stringify(await ds.query('SELECT * FROM configuraciones_canal ORDER BY id')), channelBefore);
    storedIds.push(saved.id);
    pass(label);
  }
  await verify('éxito persiste EXITOSO, HTTP, identificador y respuesta sin credenciales',
    response({ data: { messageId: 'simulado-exitoso', token: 'dato-secreto-ficticio' } }),
    { result: 'EXITOSO', httpStatus: 200, providerMessageId: 'simulado-exitoso', error: null });
  await verify('la respuesta real HTTP 200 con status SUCCESS queda EXITOSO aunque no incluya identificador',
    response({ status: 'SUCCESS' }),
    { result: 'EXITOSO', httpStatus: 200, providerMessageId: null, error: null });
  await verify('un rechazo explícito tiene prioridad sobre status SUCCESS',
    response({ status: 'SUCCESS', error: 'Rechazado' }),
    { result: 'ERROR', httpStatus: 200, providerMessageId: null, error: /rechazó el mensaje/ });
  for (const status of [400, 401, 429, 503]) {
    await verify(`HTTP ${status} persiste ERROR y diagnóstico sin reintentos automáticos`,
      response({ message: 'Rechazo simulado', token: 'dato-secreto-ficticio' }, status),
      { result: 'ERROR', httpStatus: status, error: new RegExp(`HTTP ${status}`) });
  }
  await verify('HTTP 200 con rechazo se registra como ERROR', response({ success: false, error: 'Rechazo simulado' }),
    { result: 'ERROR', httpStatus: 200, error: /rechazó el mensaje/ });
  await verify('HTTP 200 sin identificador conserva un diagnóstico de resultado indeterminado', response({ ok: true }),
    { result: 'ERROR', httpStatus: 200, error: /sin identificador/ });
  await verify('timeout conserva ERROR y causa aunque no haya respuesta HTTP',
    () => { throw new DOMException('Timeout simulado', 'AbortError'); },
    { result: 'ERROR', httpStatus: null, error: /Tiempo de espera agotado/ });
  await verify('fallo de conexión conserva ERROR y causa', () => { throw new TypeError('Conexión simulada'); },
    { result: 'ERROR', httpStatus: null, error: /No fue posible contactar/ });
  for (const [encryptedToken, error] of [[null, /token.*no está configurado/], ['invalido', /formato válido/]]) {
    const service = Object.create(notifications);
    service.activeChannelWithCredential = async () => ({ ...channel, encryptedToken });
    await verify('fallo de credencial se registra sin contactar al proveedor', null,
      { result: 'ERROR', httpStatus: null, error }, service, 0);
  }
  const inactive = Object.create(notifications);
  inactive.activeChannelWithCredential = async () => null;
  await verify('prueba bloqueada por canal no habilitado registra el motivo sin invocar al proveedor', null,
    { result: 'ERROR', httpStatus: null, channelId: null, error: /no está habilitada/ }, inactive, 0);

  const login = await http(`${process.env.ACCEPTANCE_BASE_URL}/api/auth/login`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ identifier: process.env.INITIAL_ADMIN_EMAIL, password: process.env.INITIAL_ADMIN_PASSWORD }),
  });
  assert.equal(login.status, 200);
  const cookie = login.headers.getSetCookie().map(value => value.split(';')[0]).join('; ');
  const seen = new Set();
  let previousDate = Infinity;
  for (let page = 1; page <= Math.ceil(storedIds.length / 3); page++) {
    const result = await http(`${process.env.ACCEPTANCE_BASE_URL}/api/notification-channel/test-logs?limit=3&page=${page}`, { headers: { cookie } });
    assert.equal(result.status, 200);
    const history = await result.json();
    assert.equal(history.meta.total, storedIds.length);
    for (const entry of history.data) {
      assert(!seen.has(entry.id));
      seen.add(entry.id);
      assert(new Date(entry.occurredAt).getTime() <= previousDate);
      previousDate = new Date(entry.occurredAt).getTime();
      assert(entry.result === 'EXITOSO' ? entry.error === null : Boolean(entry.error));
      assert.equal(entry.testedBy.id, actor.id);
    }
  }
  assert.deepEqual(seen, new Set(storedIds));
  pass('el historial HTTP recupera todas las pruebas persistidas, ordenadas, paginadas y con estado/error');
  assert.equal((await http(`${process.env.ACCEPTANCE_BASE_URL}/api/notification-channel/test-logs`)).status, 401);
  const invalid = await http(`${process.env.ACCEPTANCE_BASE_URL}/api/notification-channel/test`, {
    method: 'POST', headers: { cookie, 'content-type': 'application/json' },
    body: JSON.stringify({ number: '591', body: 'Hola desde Icar' }),
  });
  assert.equal(invalid.status, 400);
  assert.equal(await logs.count(), storedIds.length, 'Un formulario inválido no es un intento de envío');
  assert.equal((await ds.query('SELECT count(*)::int AS total FROM notificaciones_intentos'))[0].total, 0);
  assert.equal(JSON.stringify(await ds.query('SELECT * FROM configuraciones_canal ORDER BY id')), channelBefore);
  pass('validación y acceso bloquean solicitudes inválidas sin crear intentos ni alterar el canal');
  const callsBeforeMigration = providerCalls;
  await verifyChannelTestHistoryMigration({ ds, load, actor, channel, pass });
  assert.equal(providerCalls, callsBeforeMigration);
  assert.equal(JSON.stringify(await ds.query('SELECT * FROM configuraciones_canal ORDER BY id')), channelBefore);
  console.log(`${results.length} comprobaciones aprobadas; ${storedIds.length} registros ficticios persistidos; ningún envío real.`);
} finally {
  globalThis.fetch = http;
  await ds.destroy();
}
