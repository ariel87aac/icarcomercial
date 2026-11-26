import { MigrationInterface, QueryRunner } from 'typeorm';

export class NotificationOmissionHistory1720000059000 implements MigrationInterface {
  private async replaceStatus(queryRunner: QueryRunner, omitted: boolean): Promise<void> {
    await queryRunner.query('DROP INDEX idx_notificaciones_cola');
    await queryRunner.query('DROP INDEX idx_notificaciones_orden_pedido');
    await queryRunner.query('ALTER TABLE notificaciones ALTER COLUMN estado DROP DEFAULT');
    await queryRunner.query('ALTER TYPE estado_notificacion_enum RENAME TO estado_notificacion_anterior');
    await queryRunner.query(`CREATE TYPE estado_notificacion_enum AS ENUM
      ('PENDIENTE','PROCESANDO','ENVIADO','ENTREGADO','REINTENTO','FALLIDO'${omitted ? ",'OMITIDO'" : ''})`);
    await queryRunner.query(`ALTER TABLE notificaciones ALTER COLUMN estado
      TYPE estado_notificacion_enum USING estado::text::estado_notificacion_enum`);
    await queryRunner.query('DROP TYPE estado_notificacion_anterior');
    await queryRunner.query("ALTER TABLE notificaciones ALTER COLUMN estado SET DEFAULT 'PENDIENTE'");
    await queryRunner.query(`CREATE INDEX idx_notificaciones_cola ON notificaciones(estado, proximo_intento_at)
      WHERE estado IN ('PENDIENTE','REINTENTO')`);
    await queryRunner.query(`CREATE INDEX idx_notificaciones_orden_pedido
      ON notificaciones(pedido_id, programada_at, orden_cola)
      WHERE estado IN ('PENDIENTE','REINTENTO','PROCESANDO')`);
  }

  async up(queryRunner: QueryRunner): Promise<void> {
    await this.replaceStatus(queryRunner, true);
    await queryRunner.query('ALTER TABLE notificaciones ADD COLUMN motivo_omision varchar(500)');
    await queryRunner.query('ALTER TABLE pedidos_mensajes_salida ADD COLUMN motivo_omision varchar(500)');
    await queryRunner.query('ALTER TABLE actualizaciones_seguimiento ADD COLUMN motivo_omision_notificacion varchar(500)');
    await queryRunner.query('CREATE INDEX idx_notificaciones_reenvio ON notificaciones(reenvio_de_id) WHERE reenvio_de_id IS NOT NULL');
    await queryRunner.query(`UPDATE notificaciones SET estado = 'OMITIDO', motivo_omision = ultimo_error, ultimo_error = NULL
      WHERE estado = 'FALLIDO' AND proveedor_mensaje_id IS NULL AND ultimo_error IN
      ('Envío omitido porque el canal fue deshabilitado', 'Envío omitido porque el canal está deshabilitado')`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("UPDATE notificaciones SET estado='FALLIDO', ultimo_error=motivo_omision WHERE estado='OMITIDO'");
    await queryRunner.query('DROP INDEX idx_notificaciones_reenvio');
    await queryRunner.query('ALTER TABLE actualizaciones_seguimiento DROP COLUMN motivo_omision_notificacion');
    await queryRunner.query('ALTER TABLE pedidos_mensajes_salida DROP COLUMN motivo_omision');
    await queryRunner.query('ALTER TABLE notificaciones DROP COLUMN motivo_omision');
    await this.replaceStatus(queryRunner, false);
  }
}
