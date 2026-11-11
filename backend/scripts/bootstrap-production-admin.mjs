import { Client } from 'pg';
import { hash } from 'bcryptjs';
import { pathToFileURL } from 'node:url';

export class BootstrapError extends Error {}

export function bootstrapSettings(env) {
  if (env.NODE_ENV !== 'production' || env.ADMIN_BOOTSTRAP_CONFIRM !== 'CREATE_ICAR_ADMIN') {
    throw new BootstrapError('Confirme la operación con NODE_ENV=production y ADMIN_BOOTSTRAP_CONFIRM=CREATE_ICAR_ADMIN.');
  }
  if (env.COMPOSE_PROJECT_NAME !== 'icarcomercial' || env.DATABASE_HOST !== 'database') {
    throw new BootstrapError('El bootstrap solo se permite desde el proyecto Compose icarcomercial y su servicio database.');
  }
  const username = String(env.BOOTSTRAP_ADMIN_USERNAME ?? '').trim().toLowerCase();
  const email = String(env.BOOTSTRAP_ADMIN_EMAIL ?? '').trim().toLowerCase();
  const password = env.BOOTSTRAP_ADMIN_PASSWORD;
  if (!/^[a-z0-9._-]{3,80}$/.test(username)) throw new BootstrapError('BOOTSTRAP_ADMIN_USERNAME no es válido.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 150) throw new BootstrapError('BOOTSTRAP_ADMIN_EMAIL no es válido.');
  if (typeof password !== 'string' || password.length < 14 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new BootstrapError('BOOTSTRAP_ADMIN_PASSWORD debe tener entre 14 y 72 bytes.');
  }
  if (!env.DATABASE_NAME || !env.DATABASE_USER || !env.DATABASE_PASSWORD) throw new BootstrapError('Falta la configuración de conexión a PostgreSQL.');
  return { username, email, password };
}

export async function createProductionAdmin(client, settings) {
  const passwordHash = await hash(settings.password, 12);
  await client.query('BEGIN');
  try {
    await client.query("SET LOCAL lock_timeout = '10s'");
    await client.query('LOCK TABLE usuarios IN SHARE ROW EXCLUSIVE MODE');
    const existingAdmin = await client.query(`
      SELECT user_account.id FROM usuarios user_account
      JOIN usuarios_roles user_role ON user_role.usuario_id = user_account.id
      JOIN roles role ON role.id = user_role.rol_id
      WHERE role.name = 'ADMINISTRADOR' LIMIT 1 FOR UPDATE OF user_account
    `);
    if (existingAdmin.rowCount) throw new BootstrapError('Ya existe una cuenta con rol ADMINISTRADOR; no se realizaron cambios.');
    const collision = await client.query(
      'SELECT id FROM usuarios WHERE lower(nombre_usuario) = $1 OR lower(email) = $2 FOR UPDATE',
      [settings.username, settings.email],
    );
    if (collision.rowCount) throw new BootstrapError('El usuario o correo ya está asignado a otra cuenta.');
    const role = (await client.query("SELECT id FROM roles WHERE name = 'ADMINISTRADOR' AND status = 'ACTIVO' FOR UPDATE")).rows[0];
    if (!role) throw new BootstrapError('No existe el rol activo ADMINISTRADOR; aplique las migraciones antes del bootstrap.');
    const user = (await client.query(`
      INSERT INTO usuarios (nombre, nombre_usuario, email, password_hash, tipo_usuario, status, debe_cambiar_password)
      VALUES ('Administrador ICAR', $1, $2, $3, 'INTERNO', 'ACTIVO', true)
      RETURNING id, nombre_usuario
    `, [settings.username, settings.email, passwordHash])).rows[0];
    await client.query('INSERT INTO usuarios_roles (usuario_id, rol_id) VALUES ($1, $2)', [user.id, role.id]);
    await client.query('INSERT INTO roles_permisos (rol_id, permiso_id) SELECT $1::uuid, id FROM permisos ON CONFLICT DO NOTHING', [role.id]);
    await client.query(`
      INSERT INTO eventos_auditoria (usuario_id, modulo, accion, entidad, entidad_id, resultado, metadatos)
      VALUES ($1::uuid, 'users', 'BOOTSTRAP_ADMIN_PRODUCCION', 'usuarios', $1::text, 'EXITOSO', $2::jsonb)
    `, [user.id, JSON.stringify({ source: 'admin:bootstrap:production', mustChangePassword: true })]);
    await client.query('COMMIT');
    return { id: user.id, username: user.nombre_usuario };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}

async function main() {
  const settings = bootstrapSettings(process.env);
  const client = new Client({
    host: process.env.DATABASE_HOST,
    port: Number(process.env.DATABASE_PORT ?? 5432),
    database: process.env.DATABASE_NAME,
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    connectionTimeoutMillis: 10000,
    ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : false,
  });
  try {
    await client.connect();
    const result = await createProductionAdmin(client, settings);
    console.log(`Administrador inicial creado: ${result.username} (${result.id}). Se exigirá cambiar la contraseña al ingresar.`);
  } finally {
    await client.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error instanceof BootstrapError ? error.message : `No se pudo crear el administrador inicial (${error.code ?? 'error de conexión o ejecución'}).`);
    process.exitCode = 1;
  });
}
