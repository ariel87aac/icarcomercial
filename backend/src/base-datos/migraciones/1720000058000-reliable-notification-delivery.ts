import { MigrationInterface, QueryRunner } from 'typeorm';

export class ReliableNotificationDelivery1720000058000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE notificaciones
      ADD COLUMN orden_cola bigint GENERATED ALWAYS AS IDENTITY,
      ADD COLUMN procesamiento_token uuid,
      ADD COLUMN procesamiento_hasta timestamptz,
      ADD COLUMN proveedor_estado_at timestamptz`);
    await queryRunner.query(`CREATE INDEX idx_notificaciones_orden_pedido
      ON notificaciones(pedido_id, programada_at, orden_cola)
      WHERE estado IN ('PENDIENTE','REINTENTO','PROCESANDO')`);
    await queryRunner.query(`ALTER TABLE notificaciones_webhooks ADD COLUMN aplicado_at timestamptz`);
    await queryRunner.query(`CREATE INDEX idx_webhooks_sin_aplicar
      ON notificaciones_webhooks(proveedor_mensaje_id) WHERE aplicado_at IS NULL`);
    await queryRunner.query(`CREATE TABLE pedidos_mensajes_salida (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      pedido_id uuid NOT NULL REFERENCES pedidos(id),
      evento varchar(80) NOT NULL,
      clave_transicion varchar(200) NOT NULL,
      creado_por uuid NOT NULL REFERENCES usuarios(id),
      pedido_snapshot jsonb NOT NULL,
      confirmacion_url_cifrada text,
      ocurrido_at timestamptz NOT NULL DEFAULT clock_timestamp(),
      proximo_intento_at timestamptz NOT NULL DEFAULT now(),
      procesado_at timestamptz,
      intentos integer NOT NULL DEFAULT 0,
      ultimo_error varchar(500),
      UNIQUE(pedido_id, evento, clave_transicion)
    )`);
    await queryRunner.query(`CREATE INDEX idx_pedidos_mensajes_pendientes
      ON pedidos_mensajes_salida(pedido_id, ocurrido_at) WHERE procesado_at IS NULL`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE pedidos_mensajes_salida');
    await queryRunner.query('DROP INDEX idx_webhooks_sin_aplicar');
    await queryRunner.query('ALTER TABLE notificaciones_webhooks DROP COLUMN aplicado_at');
    await queryRunner.query('DROP INDEX idx_notificaciones_orden_pedido');
    await queryRunner.query(`ALTER TABLE notificaciones DROP COLUMN orden_cola,
      DROP COLUMN procesamiento_token, DROP COLUMN procesamiento_hasta, DROP COLUMN proveedor_estado_at`);
  }
}
