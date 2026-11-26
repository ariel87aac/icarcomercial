import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const backend = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = path.dirname(backend);
const runId = `icar-catalog-test-${Date.now()}-${process.pid}`;
const database = `${runId}-db`;
const runtime = `${runId}-runner`;
const image = process.env.ACCEPTANCE_BACKEND_IMAGE ?? 'icar-sistema-comercial-backend:latest';
const databaseImage = process.env.ACCEPTANCE_DATABASE_IMAGE ?? 'icar-sistema-comercial-database:latest';
const staging = await mkdtemp(path.join(tmpdir(), 'icar-catalog-test-'));
const output = path.join(root, 'output', 'acceptance', runId);
await mkdir(output, { recursive: true });
const containers = [];
let networkCreated = false;

async function run(command, args, { quiet = false, tolerateFailure = false } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: backend, stdio: ['ignore', 'pipe', 'pipe'] });
    const timer = setTimeout(() => child.kill('SIGTERM'), 300_000);
    let text = '';
    for (const stream of [child.stdout, child.stderr]) {
      stream.on('data', (chunk) => { text += chunk; if (!quiet) process.stdout.write(chunk); });
    }
    child.on('error', (error) => { clearTimeout(timer); reject(error); });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0 && !tolerateFailure) reject(Object.assign(new Error(`${command} terminó con código ${code}`), { output: text }));
      else resolve({ code, text });
    });
  });
}
const docker = (args, options) => run('docker', args, options);
const databaseName = 'icar_catalog_import_validation';
const user = 'catalog_test';
const password = 'IsolatedCatalogTestOnly123!';
const environment = {
  NODE_ENV: 'test', CATALOG_IMPORT_ISOLATED: 'true', DATABASE_HOST: 'database',
  DATABASE_PORT: '5432', DATABASE_NAME: databaseName, DATABASE_USER: user,
  DATABASE_PASSWORD: password, DATABASE_SSL: 'false', NOTIFICATION_WORKER_ENABLED: 'false',
};

try {
  const dependencies = await docker(['run', '--rm', '--network', 'none', '--entrypoint', 'node', image,
    '-e', 'console.log(JSON.stringify(require("/app/package.json").dependencies))'], { quiet: true });
  assert.deepEqual(JSON.parse(dependencies.text.trim()), JSON.parse(await readFile(path.join(backend, 'package.json'), 'utf8')).dependencies,
    'Reconstruir imagen backend: sus dependencias no coinciden con el proyecto');
  const config = path.join(staging, 'tsconfig.json');
  await writeFile(config, JSON.stringify({
    extends: path.join(backend, 'tsconfig.build.json'),
    compilerOptions: { outDir: path.join(staging, 'dist'), incremental: false },
    include: [path.join(backend, 'src/**/*.ts')],
    exclude: [path.join(backend, 'node_modules'), path.join(backend, 'src/**/*.spec.ts'),
      path.join(backend, 'src/base-datos/migraciones/*.local.ts')],
  }));
  await run(process.execPath, ['node_modules/typescript/bin/tsc', '-p', config]);
  await docker(['network', 'create', '--internal', runId], { quiet: true });
  networkCreated = true;
  containers.push(database);
  await docker(['run', '-d', '--name', database, '--network', runId, '--network-alias', 'database',
    '--mount', `type=bind,src=${path.join(root, 'database/init')},dst=/docker-entrypoint-initdb.d,readonly`,
    '--tmpfs', '/var/lib/postgresql:rw', '-e', `POSTGRES_DB=${databaseName}`,
    '-e', `POSTGRES_USER=${user}`, '-e', `POSTGRES_PASSWORD=${password}`,
    databaseImage, 'postgres', '-c', 'jit=off'], { quiet: true });
  let healthy = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    const result = await docker(['exec', database, 'pg_isready', '-U', user, '-d', databaseName],
      { quiet: true, tolerateFailure: true });
    if (result.code === 0) { healthy = true; break; }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  assert(healthy, 'PostgreSQL temporal no inició');
  containers.push(runtime);
  const result = await docker(['run', '--name', runtime, '--network', runId, '--entrypoint', 'node',
    ...Object.entries(environment).flatMap(([key, value]) => ['-e', `${key}=${value}`]),
    '--mount', `type=bind,src=${path.join(staging, 'dist')},dst=/app/dist,readonly`,
    '--mount', `type=bind,src=${path.join(backend, 'scripts')},dst=/app/scripts,readonly`,
    '--mount', `type=bind,src=${path.join(backend, 'assets')},dst=/app/assets,readonly`,
    image, 'scripts/catalog-import.acceptance.mjs'], { tolerateFailure: true });
  await writeFile(path.join(output, 'catalog-import.log'), result.text);
  assert.equal(result.code, 0, `Falló la aceptación. Evidencia: ${output}`);
} catch (error) {
  console.error(error.output ?? error.message);
  process.exitCode = 1;
} finally {
  for (const container of containers.reverse()) {
    const logs = await docker(['logs', container], { quiet: true, tolerateFailure: true });
    await writeFile(path.join(output, `${container.endsWith('-db') ? 'database' : 'runner'}.log`), logs.text);
    await docker(['rm', '-f', '-v', container], { quiet: true, tolerateFailure: true });
  }
  if (networkCreated) await docker(['network', 'rm', runId], { quiet: true, tolerateFailure: true });
  await rm(staging, { recursive: true, force: true });
  console.log(`Entorno temporal retirado. Evidencia: ${output}`);
}
