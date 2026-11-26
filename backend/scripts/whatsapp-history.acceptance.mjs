import assert from 'node:assert/strict';

export async function verifyNotificationHistory({ ds, notifications, outbox, publisher, order, enqueue, calls, pass, domain, repo, fetchHttp, migration }) {
  assert.equal(process.env.DATABASE_NAME, 'icar_workflow_validation');
  assert.equal(process.env.NOTIFICATION_WORKER_ENABLED, 'false');
  const actor = { id: order.createdById };
  const baseline = calls.length;
  const omitted = await enqueue(order, 'PEDIDO_CONFIRMADO', 'history-omitted', 0);
  const detail = await notifications.findOne(omitted.id);
  assert.equal(detail.status, 'OMITIDO');
  assert.equal(detail.lastError, null);
  assert.match(detail.omissionReason, /canal está deshabilitado/);
  assert.equal(detail.attempts.length, 0);
  assert.equal(detail.canResend, false);
  await assert.rejects(notifications.resend(omitted.id, actor), /deshabilitado/);
  assert.equal(await notifications.processNext(), false);
  assert.equal(calls.length, baseline);
  pass('un canal apagado registra OMITIDO con motivo, sin fallo, intento ni reenvío permitido');

  const login = await fetchHttp(`${process.env.ACCEPTANCE_BASE_URL}/api/auth/login`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ identifier: process.env.INITIAL_ADMIN_EMAIL, password: process.env.INITIAL_ADMIN_PASSWORD }),
  });
  assert.equal(login.status, 200);
  const cookie = login.headers.getSetCookie().map(value => value.split(';')[0]).join('; ');
  const api = (url, method = 'GET') => fetchHttp(`${process.env.ACCEPTANCE_BASE_URL}${url}`, {
    method, headers: { cookie, ...(method === 'POST' ? { 'content-type': 'application/json' } : {}) },
    ...(method === 'POST' ? { body: '{}' } : {}),
  });
  const history = await api(`/api/notifications?status=OMITIDO&orderId=${order.id}&limit=1&page=1`);
  assert.equal(history.status, 200);
  const firstPage = await history.json();
  assert.equal(firstPage.data.length, 1);
  assert(firstPage.meta.total > 1);
  assert(firstPage.data.every(item => item.status === 'OMITIDO' && item.orderId === order.id));
  const nextPage = await (await api(`/api/notifications?status=OMITIDO&orderId=${order.id}&limit=1&page=2`)).json();
  assert.notEqual(nextPage.data[0].id, firstPage.data[0].id);
  assert.equal((await api(`/api/notifications/${omitted.id}/resend`, 'POST')).status, 400);
  assert.equal((await fetchHttp(`${process.env.ACCEPTANCE_BASE_URL}/api/notifications/${omitted.id}/resend`, { method: 'POST' })).status, 401);
  pass('el historial HTTP filtra omitidos, pagina sin repetir registros y protege el reenvío');

  await ds.transaction(manager => outbox.record(manager, order.id, 'PEDIDO_RECIBIDO', actor.id,
    'https://isolated.invalid/confirmar/history', 'history-off-on'));
  const { TrackingService } = domain('tracking.service');
  const tracking = Object.create(TrackingService.prototype);
  Object.assign(tracking, { dataSource: ds, notifications,
    updates: repo('tracking-update.entity', 'TrackingUpdate'), loadOrder: async () => order,
    project: async () => ({ status: 'EN_RUTA', pendingPriorStops: 19, estimatedFrom: null, estimatedUntil: null }),
    ensureOrderLink: async () => { throw new Error('fallo de publicación simulado'); },
  });
  await assert.rejects(tracking.captureOrder(order.id, 'history-off-on'), /simulado/);
  await notifications.setChannelActive(true, actor);
  await publisher.flushPending(order.id);
  tracking.ensureOrderLink = async () => 'https://isolated.invalid/seguimiento/prueba';
  await tracking.flushPendingUpdates();
  const frozen = await ds.query(`SELECT estado FROM notificaciones WHERE clave_idempotencia=$1`, [`${order.id}:PEDIDO_RECIBIDO:history-off-on`]);
  assert.equal(frozen[0].estado, 'OMITIDO');
  const trackRecord = await ds.query(`SELECT n.estado FROM notificaciones n JOIN actualizaciones_seguimiento s
    ON n.clave_idempotencia = s.pedido_id || ':SALIDA_RUTA:' || s.id WHERE s.evento_origen='history-off-on'`);
  assert.equal(trackRecord[0].estado, 'OMITIDO');
  assert.equal(await notifications.processNext(), false);
  assert.equal(calls.length, baseline);
  pass('reactivar antes de publicar no envía retroactivamente pedidos ni actualizaciones de seguimiento');

  assert.equal((await notifications.findOne(omitted.id)).canResend, true);
  const concurrent = await Promise.allSettled([notifications.resend(omitted.id, actor), notifications.resend(omitted.id, actor)]);
  assert.equal(concurrent.filter(result => result.status === 'fulfilled').length, 1);
  const resend = concurrent.find(result => result.status === 'fulfilled').value;
  assert.equal(resend.status, 'PENDIENTE');
  assert.equal(resend.resentFromId, omitted.id);
  assert.equal(resend.renderedBody, omitted.renderedBody);
  assert.equal(resend.omissionReason, null);
  assert.equal((await notifications.findOne(omitted.id)).status, 'OMITIDO');
  assert.equal((await notifications.findOne(omitted.id)).canResend, false);
  assert.equal((await ds.query(`SELECT count(*)::int AS total FROM eventos_auditoria
    WHERE accion='REENVIAR_NOTIFICACION' AND entidad_id=$1`, [resend.id]))[0].total, 1);
  await assert.rejects(notifications.resend(resend.id, actor), /Solo se pueden/);
  await notifications.processNext();
  assert.equal((await notifications.findOne(resend.id)).status, 'ENVIADO');
  await assert.rejects(notifications.resend(resend.id, actor), /Solo se pueden/);
  pass('reenvío concurrente crea una sola copia auditada, preserva el original y bloquea pendientes/enviados');

  // Saving disabled configuration must enforce exactly the same policy as the on/off control.
  const pending = await enqueue(order, 'SALIDA_RUTA', 'history-save-off', 0);
  await ds.transaction(manager => outbox.record(manager, order.id, 'PEDIDO_CANCELADO', actor.id, undefined, 'history-save-off'));
  const channel = await notifications.getChannel();
  await notifications.saveChannel({ ...channel, active: false }, actor);
  await notifications.setChannelActive(true, actor);
  await publisher.flushPending(order.id);
  assert.equal((await notifications.findOne(pending.id)).status, 'OMITIDO');
  assert.equal((await ds.query('SELECT estado FROM notificaciones WHERE clave_idempotencia=$1', [`${order.id}:PEDIDO_CANCELADO:history-save-off`]))[0].estado, 'OMITIDO');
  assert.equal(await notifications.processNext(), false);
  pass('guardar configuración apagada conserva omisiones aunque se reactive antes del siguiente ciclo');

  await notifications.setChannelActive(false, actor);
  const payment = await notifications.enqueuePayment({ id: 'isolated-payment', code: null,
    customer: order.customer, customerId: order.customerId, registeredById: actor.id,
    applications: [{ sale: { order } }] }, 1);
  assert.equal(payment.status, 'OMITIDO');
  assert.equal((await notifications.findOne(payment.id)).attempts.length, 0);
  pass('los avisos de cobro también se conservan sin invocar al proveedor cuando el canal está apagado');

  await notifications.setChannelActive(true, actor);
  const failed = await enqueue(order, 'SALIDA_RUTA', 'history-failed', 0);
  await ds.query("UPDATE notificaciones SET estado='FALLIDO', ultimo_error='Rechazo simulado' WHERE id=$1", [failed.id]);
  const firstRetry = await notifications.resend(failed.id, actor);
  await ds.query("UPDATE notificaciones SET estado='FALLIDO', ultimo_error='Rechazo simulado' WHERE id=$1", [firstRetry.id]);
  const secondRetry = await notifications.resend(firstRetry.id, actor);
  assert.equal(secondRetry.resentFromId, firstRetry.id);
  await assert.rejects(notifications.resend(failed.id, actor), /ya tiene un reenvío/);
  await notifications.setChannelActive(false, actor);
  pass('un reenvío fallido admite otra acción manual desde su propio registro sin duplicar el original');

  const runner = ds.createQueryRunner();
  await runner.connect();
  try {
    await runner.startTransaction();
    await migration.down(runner);
    await runner.query("UPDATE notificaciones SET ultimo_error='Envío omitido porque el canal fue deshabilitado' WHERE id=$1", [omitted.id]);
    await migration.up(runner);
    const historical = (await runner.query('SELECT estado, motivo_omision, ultimo_error FROM notificaciones WHERE id=$1', [omitted.id]))[0];
    assert.equal(historical.estado, 'OMITIDO');
    assert.equal(historical.ultimo_error, null);
    assert.match(historical.motivo_omision, /deshabilitado/);
    assert.equal((await runner.query('SELECT estado FROM notificaciones WHERE id=$1', [failed.id]))[0].estado, 'FALLIDO');
    await runner.commitTransaction();
  } catch (error) { await runner.rollbackTransaction(); throw error; }
  finally { await runner.release(); }
  pass('la migración reclasifica omisiones históricas identificables y conserva fallos reales');
}
