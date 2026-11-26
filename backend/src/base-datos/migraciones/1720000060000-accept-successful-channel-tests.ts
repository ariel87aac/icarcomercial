import { MigrationInterface, QueryRunner } from 'typeorm';

export class AcceptSuccessfulChannelTests1720000060000 implements MigrationInterface {
  private readonly previousError = 'Respuesta sin identificador de mensaje; resultado indeterminado, revisar antes de reenviar';
  private readonly migration = 'AcceptSuccessfulChannelTests1720000060000';

  async up(queryRunner: QueryRunner): Promise<void> {
    // Solo corrige el falso negativo cuyo formato real fue verificado. No reenvía mensajes.
    await queryRunner.query(`WITH corrected AS (
      UPDATE registros_prueba_canal SET resultado='EXITOSO', error=NULL
      WHERE resultado='ERROR' AND codigo_http=200 AND proveedor_mensaje_id IS NULL
        AND respuesta_sanitizada='{"status":"SUCCESS"}'::jsonb AND error=$1
      RETURNING id
    ) INSERT INTO eventos_auditoria (modulo,accion,entidad,entidad_id,resultado,metadatos)
      SELECT 'notifications','CORREGIR_RESULTADO_PRUEBA','registros_prueba_canal',id::text,'EXITOSO',
        jsonb_build_object('migration',$2::text,'resultadoAnterior','ERROR','errorAnterior',$1::text,
          'motivo','La API confirmó SUCCESS sin identificador de mensaje') FROM corrected`,
    [this.previousError, this.migration]);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    // Conserva la auditoría original y añade la reversión solo para los registros corregidos.
    await queryRunner.query(`WITH restored AS (
      UPDATE registros_prueba_canal p SET resultado='ERROR', error=$1
      WHERE p.resultado='EXITOSO' AND p.error IS NULL AND p.codigo_http=200
        AND p.proveedor_mensaje_id IS NULL AND p.respuesta_sanitizada='{"status":"SUCCESS"}'::jsonb
        AND EXISTS (SELECT 1 FROM eventos_auditoria a WHERE a.entidad='registros_prueba_canal'
          AND a.entidad_id=p.id::text AND a.accion='CORREGIR_RESULTADO_PRUEBA'
          AND a.metadatos->>'migration'=$2)
      RETURNING p.id
    ) INSERT INTO eventos_auditoria (modulo,accion,entidad,entidad_id,resultado,metadatos)
      SELECT 'notifications','REVERTIR_CORRECCION_PRUEBA','registros_prueba_canal',id::text,'EXITOSO',
        jsonb_build_object('migration',$2::text,'resultadoRestaurado','ERROR','errorRestaurado',$1::text)
      FROM restored`, [this.previousError, this.migration]);
  }
}
