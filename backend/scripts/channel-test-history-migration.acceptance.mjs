import assert from 'node:assert/strict';

export async function verifyChannelTestHistoryMigration({ ds, load, actor, channel, pass }) {
  assert.equal(process.env.DATABASE_NAME, 'icar_workflow_validation');
  const { AcceptSuccessfulChannelTests1720000060000 } = load('base-datos/migraciones/1720000060000-accept-successful-channel-tests');
  const { ChannelTestLog } = load('modulos/seguimiento-mensajeria/entidades/channel-test-log.entity');
  const migration = new AcceptSuccessfulChannelTests1720000060000();
  const previousError = 'Respuesta sin identificador de mensaje; resultado indeterminado, revisar antes de reenviar';
  const runner = ds.createQueryRunner();
  await runner.connect();
  await runner.startTransaction();
  try {
    const logs = runner.manager.getRepository(ChannelTestLog);
    const fixture = overrides => logs.save(logs.create({ channelId: channel.id, testedById: actor.id,
      maskedRecipient: '•••••••0000', result: 'ERROR', httpStatus: 200, durationMs: 1,
      providerMessageId: null, sanitizedResponse: { status: 'SUCCESS' }, error: previousError, ...overrides }));
    const target = await fixture({});
    const unaffected = [];
    for (const overrides of [
      { httpStatus: 401 },
      { sanitizedResponse: { status: 'FAILED' } },
      { sanitizedResponse: { status: 'SUCCESS', error: 'Rechazo explícito' } },
      { error: 'Otro error' },
      { result: 'EXITOSO', error: null },
    ]) unaffected.push(await fixture(overrides));
    const before = JSON.stringify(unaffected);
    const read = id => logs.findOneByOrFail({ id });
    const readUnaffected = async () => {
      const items = [];
      for (const item of unaffected) items.push(await read(item.id));
      return JSON.stringify(items);
    };
    await migration.up(runner);
    const corrected = await read(target.id);
    assert.equal(corrected.result, 'EXITOSO');
    assert.equal(corrected.error, null);
    assert.deepEqual(corrected.sanitizedResponse, target.sanitizedResponse);
    assert.equal(corrected.providerMessageId, null);
    assert.equal(corrected.occurredAt.getTime(), target.occurredAt.getTime());
    assert.equal(await readUnaffected(), before);
    const audit = await runner.query(`SELECT metadatos FROM eventos_auditoria
      WHERE entidad_id=$1 AND accion='CORREGIR_RESULTADO_PRUEBA'`, [target.id]);
    assert.equal(audit.length, 1);
    assert.equal(audit[0].metadatos.errorAnterior, previousError);
    pass('la migración corrige solo el falso ERROR identificado y conserva la respuesta, fecha y auditoría');
    await migration.up(runner);
    assert.equal((await runner.query(`SELECT count(*)::int AS total FROM eventos_auditoria
      WHERE entidad_id=$1 AND accion='CORREGIR_RESULTADO_PRUEBA'`, [target.id]))[0].total, 1);
    await migration.down(runner);
    assert.equal((await read(target.id)).result, 'ERROR');
    assert.equal((await read(target.id)).error, previousError);
    assert.equal(await readUnaffected(), before);
    assert.equal((await runner.query(`SELECT count(*)::int AS total FROM eventos_auditoria
      WHERE entidad_id=$1 AND accion='REVERTIR_CORRECCION_PRUEBA'`, [target.id]))[0].total, 1);
    pass('la corrección es idempotente y se puede revertir sin alterar otros registros');
  } finally {
    await runner.rollbackTransaction();
    await runner.release();
  }
}
