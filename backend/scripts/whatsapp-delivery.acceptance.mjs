import { verifyNotificationHistory } from './whatsapp-history.acceptance.mjs';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

assert.equal(process.env.DATABASE_NAME, 'icar_workflow_validation');
assert.equal(process.env.NOTIFICATION_WORKER_ENABLED, 'false');
const require = createRequire(import.meta.url);
const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
execFileSync(process.execPath, [path.join(base, 'scripts/order-workflow.acceptance.mjs')], { stdio: 'inherit' });
require('reflect-metadata');
const { DataSource } = require('typeorm');
const { ConfigService } = require('@nestjs/config');
const domain = name => require(path.join(base, 'dist/modulos/seguimiento-mensajeria', `${name}.js`));
const { NotificationService } = domain('notification.service');
const { NotificationDeliveryService } = domain('notification-delivery.service');
const { OrderMessageOutboxService } = domain('order-message-outbox.service');
const { OrderMessagePublisherService } = domain('order-message-publisher.service');
const { ChannelTokenCipherService } = domain('channel-token-cipher.service');
const { LimiteApiAdapter } = domain('limite-api.adapter');
const { Order } = require(path.join(base, 'dist/modulos/pedidos/entidades/order.entity.js'));
const ds = new DataSource({ type: 'postgres', host: process.env.DATABASE_HOST,
  port: Number(process.env.DATABASE_PORT ?? 5432), database: process.env.DATABASE_NAME,
  username: process.env.DATABASE_USER, password: process.env.DATABASE_PASSWORD,
  entities: [path.join(base, 'dist/**/*.entity.js')], synchronize: false });
await ds.initialize();
const config = new ConfigService({ ...process.env, WHATSAPP_WEBHOOK_TOKEN: 'isolated-webhook-only' });
const cipher = new ChannelTokenCipherService(config);
const delivery = new NotificationDeliveryService(ds);
const repo = (file, name) => ds.getRepository(domain(`entidades/${file}`)[name]);
const notifications = new NotificationService(
  repo('notification.entity', 'Notification'), repo('notification-template.entity', 'NotificationTemplate'),
  repo('estimation-setting.entity', 'EstimationSetting'), repo('channel-setting.entity', 'ChannelSetting'),
  repo('channel-test-log.entity', 'ChannelTestLog'), repo('notification-attempt.entity', 'NotificationAttempt'),
  repo('notification-webhook.entity', 'NotificationWebhook'), ds, { record: async () => {} },
  new LimiteApiAdapter(), cipher, config, delivery);
const outbox = new OrderMessageOutboxService(cipher);
const publisher = new OrderMessagePublisherService(ds, notifications,
  { ensureOrderLink: async () => 'https://isolated.invalid/seguimiento/prueba' }, cipher);
const { NotificationOmissionHistory1720000059000 } = require(path.join(base, 'dist/base-datos/migraciones/1720000059000-notification-omission-history.js'));
const migration = new NotificationOmissionHistory1720000059000();
const results = [];
const pass = description => { results.push(description); console.log(`✓ WA-${results.length} ${description}`); };
let responseHandler;
const calls = [];
const fetchHttp = globalThis.fetch;
// Every provider request in this process is intercepted. The isolated network also has no external access.
globalThis.fetch = async (url, options) => {
  assert.equal(url, 'https://127.0.0.1:9/messages');
  const request = JSON.parse(options.body);
  calls.push(request.body);
  return responseHandler ? responseHandler(request) : new Response(JSON.stringify({ ok: true, providerMessageId: `mock-${calls.length}` }), { status: 200 });
};
try {
  const orders = await ds.getRepository(Order).find({ relations: { customer: true, details: true }, order: { createdAt: 'ASC' }, take: 2 });
  const order = orders[0], other = orders[1];
  assert(order && other);
  const existingOutbox = await ds.query('SELECT count(*)::int AS count FROM pedidos_mensajes_salida WHERE procesado_at IS NOT NULL');
  assert(existingOutbox[0].count >= 10, 'el flujo HTTP debe persistir y publicar sus avisos comerciales');
  await ds.query("UPDATE notificaciones SET estado='FALLIDO' WHERE estado IN ('PENDIENTE','REINTENTO')");
  await ds.query('UPDATE actualizaciones_seguimiento SET notificacion_procesada=true');
  await ds.query('UPDATE notificaciones_eventos_configuracion SET habilitado=true');
  const enqueue = (target, event, key, offset) => notifications.enqueue(target, null, event, 1,
    { customerName: 'Prueba aislada', orderReference: target.code, confirmationUrl: 'https://isolated.invalid/aprobar' },
    key, new Date(Date.now() - 60_000 + offset));
  const received = await enqueue(order, 'PEDIDO_RECIBIDO', 'sequence', 0);
  const confirmed = await enqueue(order, 'PEDIDO_CONFIRMADO', 'sequence', 1000);
  const route = await enqueue(order, 'SALIDA_RUTA', 'sequence', 2000);
  const delivered = await enqueue(order, 'ENTREGADO', 'sequence', 3000);
  const independent = await enqueue(other, 'PEDIDO_RECIBIDO', 'independent', 4000);
  let failures = 1;
  responseHandler = () => failures-- > 0
    ? new Response('{}', { status: 503 })
    : new Response(JSON.stringify({ ok: true, providerMessageId: `mock-${calls.length}` }), { status: 200 });
  await ds.query('UPDATE configuraciones_canal SET max_reintentos=3, demora_reintento_segundos=60 WHERE activa');
  assert.equal(await notifications.processNext(), true);
  assert.equal((await notifications.findOne(received.id)).status, 'REINTENTO');
  assert.equal(await notifications.processNext(), true);
  assert.equal((await notifications.findOne(independent.id)).status, 'ENVIADO');
  assert.equal(await notifications.processNext(), false, 'el resto del pedido debe esperar el reintento');
  assert.equal((await notifications.findOne(confirmed.id)).status, 'PENDIENTE');
  pass('el reintento bloquea solo ese pedido y permite enviar otros');
  await ds.query('UPDATE notificaciones SET proximo_intento_at=now() WHERE id=$1', [received.id]);
  for (let i = 0; i < 4; i++) assert.equal(await notifications.processNext(), true);
  const sequence = await ds.query(`SELECT n.id FROM notificaciones_intentos a JOIN notificaciones n ON n.id=a.notificacion_id
    WHERE n.id=ANY($1::uuid[]) AND a.estado='ENVIADO' ORDER BY a.fecha_hora`, [[received.id, confirmed.id, route.id, delivered.id]]);
  assert.deepEqual(sequence.map(row => row.id), [received.id, confirmed.id, route.id, delivered.id]);
  pass('Recibido → Confirmado → En reparto → Entregado conserva el orden después del reintento');

  const concurrentA = await enqueue(order, 'PEDIDO_CONFIRMADO', 'concurrent-a', 0);
  const concurrentB = await enqueue(order, 'SALIDA_RUTA', 'concurrent-b', 1000);
  let release;
  const networkGate = new Promise(resolve => { release = resolve; });
  let started;
  const startedGate = new Promise(resolve => { started = resolve; });
  responseHandler = async () => { started(); await networkGate; return new Response(JSON.stringify({ ok: true, providerMessageId: 'concurrent' }), { status: 200 }); };
  const firstWorker = notifications.processNext();
  await startedGate;
  assert.equal(await notifications.processNext(), false);
  assert.equal((await notifications.findOne(concurrentB.id)).status, 'PENDIENTE');
  release(); await firstWorker;
  responseHandler = null; await notifications.processNext();
  assert.equal((await notifications.findOne(concurrentA.id)).attempts.length, 1);
  pass('dos trabajadores concurrentes no duplican ni adelantan mensajes del mismo pedido');

  const early = await enqueue(order, 'ENTREGADO', 'early', 0);
  const dto = { eventId: 'early-delivery', messageId: 'early-provider', status: 'DELIVERED', occurredAt: new Date().toISOString() };
  responseHandler = async () => {
    await delivery.webhook(dto);
    return new Response(JSON.stringify({ ok: true, providerMessageId: dto.messageId }), { status: 200 });
  };
  await notifications.processNext();
  assert.equal((await notifications.findOne(early.id)).status, 'ENTREGADO');
  const duplicates = await Promise.all([delivery.webhook(dto), delivery.webhook(dto)]);
  assert(duplicates.every(result => result.duplicate));
  await delivery.webhook({ ...dto, eventId: 'late-sent', status: 'SENT', occurredAt: new Date(Date.now() - 10000).toISOString() });
  await delivery.webhook({ ...dto, eventId: 'late-failure', status: 'FAILED' });
  assert.equal((await notifications.findOne(early.id)).status, 'ENTREGADO');
  pass('webhook anticipado, duplicados concurrentes y eventos atrasados conservan ENTREGADO');

  responseHandler = null;
  const stuck = await enqueue(order, 'PEDIDO_CONFIRMADO', 'stuck', 0);
  await ds.query(`UPDATE notificaciones SET estado='PROCESANDO', procesamiento_token=gen_random_uuid(),
    procesamiento_hasta=now()+interval '1 hour' WHERE id=$1`, [stuck.id]);
  const staleWorker = await notifications.findOne(stuck.id);
  await delivery.recover(60000);
  assert.equal((await notifications.findOne(stuck.id)).status, 'PROCESANDO');
  await ds.query("UPDATE notificaciones SET procesamiento_hasta=now()-interval '1 second' WHERE id=$1", [stuck.id]);
  await delivery.recover(60000);
  assert.equal((await notifications.findOne(stuck.id)).status, 'FALLIDO');
  await delivery.finish(staleWorker, { ok: true, recoverable: false, status: 200, response: {}, messageId: 'late-worker', error: null }, 3, 60);
  assert.equal((await notifications.findOne(stuck.id)).status, 'FALLIDO');
  pass('recupera una interrupción posterior al arranque sin reenviar ni aceptar un trabajador vencido');

  await assert.rejects(ds.transaction(async manager => {
    await outbox.record(manager, order.id, 'PEDIDO_RECIBIDO', order.createdById, 'https://isolated.invalid/confirmar/rollback', 'rollback');
    throw new Error('rollback intencional');
  }), /rollback intencional/);
  assert.equal((await ds.query("SELECT count(*)::int AS count FROM pedidos_mensajes_salida WHERE clave_transicion='rollback'"))[0].count, 0);
  await ds.transaction(manager => outbox.record(manager, order.id, 'PEDIDO_RECIBIDO', order.createdById,
    'https://isolated.invalid/confirmar/recovery', 'outbox-recovery'));
  const durable = (await ds.query("SELECT * FROM pedidos_mensajes_salida WHERE clave_transicion='outbox-recovery'"))[0];
  assert(durable.confirmacion_url_cifrada.startsWith('v1:'));
  assert(!JSON.stringify(durable.pedido_snapshot).includes('confirmar/recovery'));
  const failedPublisher = new OrderMessagePublisherService(ds, notifications,
    { ensureOrderLink: async () => { throw new Error('interrupción simulada'); } }, cipher);
  await failedPublisher.flushPending(order.id);
  assert.equal((await ds.query('SELECT procesado_at FROM pedidos_mensajes_salida WHERE id=$1', [durable.id]))[0].procesado_at, null);
  await ds.query('UPDATE pedidos_mensajes_salida SET proximo_intento_at=now() WHERE id=$1', [durable.id]);
  await publisher.flushPending(order.id);
  await publisher.flushPending(order.id);
  const recovered = await ds.query('SELECT * FROM notificaciones WHERE clave_idempotencia=$1', [`${order.id}:PEDIDO_RECIBIDO:outbox-recovery`]);
  assert.equal(recovered.length, 1);
  assert(recovered[0].cuerpo_renderizado.includes('confirmar/recovery'));
  pass('el aviso transaccional revierte con rollback y se recupera una sola vez tras fallar el encolado');
  await notifications.processNext();

  const rejected = await enqueue(order, 'PEDIDO_CONFIRMADO', 'rejected', 0);
  responseHandler = () => new Response(JSON.stringify({ ok: false, error: 'rechazado' }), { status: 200 });
  await notifications.processNext();
  assert.equal((await notifications.findOne(rejected.id)).status, 'FALLIDO');
  pass('HTTP 200 con rechazo explícito nunca queda ENVIADO');
  const acceptedWithoutId = await enqueue(order, 'PEDIDO_CONFIRMADO', 'accepted-without-id', 0);
  const callsBeforeSuccess = calls.length;
  responseHandler = () => new Response(JSON.stringify({ status: 'SUCCESS' }), { status: 200 });
  assert.equal(await notifications.processNext(), true);
  const acceptedDetail = await notifications.findOne(acceptedWithoutId.id);
  assert.equal(acceptedDetail.status, 'ENVIADO');
  assert.equal(acceptedDetail.providerMessageId, null);
  assert.equal(acceptedDetail.lastError, null);
  assert.equal(acceptedDetail.attempts.length, 1);
  assert.equal(acceptedDetail.canResend, false);
  assert.equal(await notifications.processNext(), false);
  assert.equal(calls.length, callsBeforeSuccess + 1);
  pass('HTTP 200 con SUCCESS sin identificador queda ENVIADO y no vuelve a enviarse');
  const pending = await enqueue(order, 'SALIDA_RUTA', 'disabled', 0);
  await ds.transaction(manager => outbox.record(manager, order.id, 'PEDIDO_CANCELADO', order.createdById, undefined, 'disabled'));
  const countBefore = calls.length;
  await notifications.setChannelActive(false, { id: order.createdById });
  assert.equal(await notifications.processNext(), false);
  assert.equal(calls.length, countBefore);
  assert.equal((await notifications.findOne(pending.id)).status, 'OMITIDO');
  await publisher.flushPending(order.id);
  assert.equal((await ds.query('SELECT count(*)::int AS count FROM pedidos_mensajes_salida WHERE procesado_at IS NULL'))[0].count, 0);
  pass('deshabilitar cierra la cola y los avisos persistentes sin contactar al proveedor');
  responseHandler = null;
  await verifyNotificationHistory({ ds, notifications, outbox, publisher, order, enqueue, calls, pass, domain, repo, fetchHttp, migration });
  console.log(`${results.length} comprobaciones WhatsApp aprobadas; todos los envíos fueron simulados.`);
} finally { await ds.destroy(); }
