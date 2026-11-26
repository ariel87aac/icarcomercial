"""Ejecuta pruebas existentes, preserva salidas y oculta secretos sin cambiar aserciones."""
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
import json, os, platform, re, shlex, signal, subprocess, sys, time

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'evidencias-td'
ENV = {k: v for k, v in os.environ.items() if k in ['PATH', 'HOME', 'TMPDIR', 'DOCKER_HOST', 'DOCKER_CONTEXT']}
ENV.update(NODE_ENV='test', TZ='America/La_Paz', NO_COLOR='1', TERM='dumb',
           NOTIFICATION_WORKER_ENABLED='false', DATABASE_HOST='127.0.0.1', DATABASE_PORT='1',
           DATABASE_NAME='icar_td_unit_no_database', DATABASE_USER='icar_evidence',
           DATABASE_PASSWORD='unused-local-sentinel', DATABASE_SSL='false')

def now():
    return datetime.now(ZoneInfo('America/La_Paz')).isoformat(timespec='seconds')

def command(args):
    return shlex.join(str(x) for x in args)

def read_command(args):
    return subprocess.run(args, cwd=ROOT, env=ENV, text=True, capture_output=True).stdout.strip()

def sanitize(text):
    # Valores sintéticos que podrían aparecer en fallos de las pruebas existentes.
    values = {'unused-local-sentinel'}
    for p in list((ROOT/'backend/scripts').glob('*.mjs')) + list((ROOT/'backend/src').rglob('*.spec.ts')):
        source = p.read_text()
        for pattern in [r"(?<![A-Za-z0-9_])(?:password|newPassword|adminPassword|providerToken|JWT_SECRET|CHANNEL_CREDENTIALS_KEY|INITIAL_ADMIN_PASSWORD|DATABASE_PASSWORD)\s*[:=]\s*['\"]([^'\"]+)['\"]",
                        r"process\.env\.(?:INITIAL_ADMIN_PASSWORD|DATABASE_PASSWORD|JWT_SECRET|CHANNEL_CREDENTIALS_KEY)\s*\?\?\s*['\"]([^'\"]+)['\"]"]:
            values.update(re.findall(pattern, source, re.I))
    for value in sorted(values, key=len, reverse=True):
        if len(value) >= 6 and not value.startswith(('http', 'process.')):
            text = text.replace(value, '[OCULTO]')
    text = re.sub(r'postgres(?:ql)?://[^\s\"\']+', '[OCULTO]', text)
    text = re.sub(r'(?i)(Bearer\s+)\S+', r'\1[OCULTO]', text)
    text = re.sub(r'eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+', '[OCULTO]', text)
    text = re.sub(r'\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}', '[OCULTO]', text)
    text = re.sub(r'(/(?:seguimiento|tracking|confirmacion)/)[A-Za-z0-9_-]{40,}', r'\1[OCULTO]', text)
    text = re.sub(r'(?i)([\"\']?(?:password|DATABASE_PASSWORD|INITIAL_ADMIN_PASSWORD|JWT_SECRET|CHANNEL_CREDENTIALS_KEY|accessToken|refreshToken|token_cifrado|token_hash|phone|taxId|nit|ci)[\"\']?\s*[:=]\s*)([\"\'])([^\n]*?)\2', r'\1\2[OCULTO]\2', text)
    return text

def vitest(folder, filters, coverage=False):
    dest = OUT/folder
    args = ['npm', '--prefix', 'backend', 'run', 'test:cov' if coverage else 'test', '--', *filters,
            '--reporter=verbose', '--reporter=json', f'--outputFile={dest}/vitest.json']
    if coverage:
        args += ['--coverage.reporter=text', '--coverage.reporter=json-summary', '--coverage.reporter=html',
                 '--coverage.include=src/**/*.ts', f'--coverage.reportsDirectory={dest}/coverage']
    return args

JOBS = []
def add(folder, evidence, label, commands, kind, files, historical=None):
    JOBS.append(dict(folder=folder, evidence=evidence, label=label, commands=commands,
                     kind=kind, files=files, historical=historical))

add('transversal/regresion-backend', 'TR-REG', 'Regresión backend y cobertura V8',
    [vitest('transversal/regresion-backend', [], True)], 'unit', ['backend/src/**/*.spec.ts'], 166)
add('I1/E02-domicilios', 'I1-E02', 'Domicilios: pruebas unitarias específicas',
    [vitest('I1/E02-domicilios', ['src/modulos/clientes/customer-address.service.spec.ts'])],
    'unit', ['backend/src/modulos/clientes/customer-address.service.spec.ts'], 3)
add('I1/E04-unitarias', 'I1-E04', 'Seguridad, clientes, zonas y administrador',
    [vitest('I1/E04-unitarias', ['src/modulos/seguridad', 'src/modulos/clientes', 'src/modulos/zonas-reparto']),
     ['node', '--test', '--test-reporter=tap', 'backend/scripts/recover-admin.test.mjs', 'backend/scripts/bootstrap-production-admin.test.mjs']],
    'unit', ['backend/src/modulos/seguridad', 'backend/src/modulos/clientes', 'backend/src/modulos/zonas-reparto',
             'backend/scripts/recover-admin.test.mjs', 'backend/scripts/bootstrap-production-admin.test.mjs'])
add('I2/E02-unitarias', 'I2-E02', 'Pedidos, precios, validación e inventario',
    [vitest('I2/E02-unitarias', ['src/modulos/pedidos', 'src/modulos/almacen', 'src/modulos/productos'])],
    'unit', ['backend/src/modulos/pedidos', 'backend/src/modulos/almacen', 'backend/src/modulos/productos'])
add('I3/E06-arquitectura', 'I3-E06', 'Arquitectura y composición de Producción',
    [vitest('I3/E06-arquitectura', ['production-architecture.spec.ts', 'production-composition.spec.ts'])],
    'unit', ['backend/src/modulos/produccion/production-architecture.spec.ts', 'backend/src/modulos/produccion/production-composition.spec.ts'], 19)
add('I5/E02-unitarias', 'I5-E02', 'Adaptador, cola y configuración de mensajería simulados',
    [vitest('I5/E02-unitarias', ['src/modulos/seguimiento-mensajeria'])], 'unit', ['backend/src/modulos/seguimiento-mensajeria'])
add('I6/E02-unitarias', 'I6-E02', 'Cálculos y documentos de ventas y cobranzas',
    [vitest('I6/E02-unitarias', ['src/modulos/ventas-cobranzas'])], 'unit', ['backend/src/modulos/ventas-cobranzas'])

for folder, evidence, suite, file, historical in [
    ('I1/E01-admin-recovery', 'I1-E01', 'admin-recovery', 'recover-admin', 9),
    ('I2/E01-orders', 'I2-E01', 'orders', 'iteration-two', 47),
    ('I3/E01-production', 'I3-E01', 'production', 'iteration-three', 27),
    ('I3/E02-production-plant', 'I3-E02', 'production-plant', 'production-plant', 12),
    ('I3/E03-production-scope', 'I3-E03', 'production-scope', 'production-tracking-scope', None),
    ('I3/E04-stock-requests', 'I3-E04', 'stock-requests', 'stock-replenishment', 6),
    ('transversal/flujo-unificado', 'TR-WF', 'workflow', 'order-workflow', 22),
]:
    add(folder, evidence, suite, [['npm', '--prefix', 'backend', 'run', 'test:acceptance:isolated', '--', suite]],
        'acceptance', [f'backend/scripts/{file}.acceptance.mjs'], historical)
for iteration, name in [(1,'one'), (4,'four'), (5,'five'), (6,'six')]:
    add(f'I{iteration}/E0{3 if iteration==1 else 1}-iteration-{name}', f'I{iteration}-E0{3 if iteration==1 else 1}',
        f'iteration-{name}', [['node', 'evidencias-td/herramientas/aceptacion-adicional.mjs', f'iteration-{name}']],
        'acceptance', [f'backend/scripts/iteration-{name}.acceptance.mjs'], 46 if iteration==4 else None)

def execute(job):
    dest=OUT/job['folder']; dest.mkdir(parents=True, exist_ok=True)
    started=now(); head=read_command(['git','rev-parse','HEAD'])
    status=read_command(['git','status','--porcelain'])
    metadata = [f'Fecha inicio: {started}', 'Zona: America/La_Paz', f'Commit: {head}',
                'git log -1 --format="%h %cd": '+read_command(['git','log','-1','--format=%h %cd']),
                'git status --porcelain:', status or '(limpio)', 'Node local: '+read_command(['node','-v']),
                'npm: '+read_command(['npm','-v']), 'SO: '+platform.platform(),
                'Variables de conexión heredadas: eliminadas; no se carga .env operativo.',
                'NOTIFICATION_WORKER_ENABLED=false; sin credenciales reales del proveedor.']
    if job['kind']=='acceptance':
        metadata += ['BD: contenedor exclusivo, host database, PostgreSQL tmpfs; red --internal; sin puertos publicados.',
                     'DATABASE_USER=icar_acceptance; DATABASE_PASSWORD=[OCULTO]; JWT_SECRET=[OCULTO]; CHANNEL_CREDENTIALS_KEY=[OCULTO].',
                     read_command(['docker','version','--format','Docker cliente={{.Client.Version}} servidor={{.Server.Version}}'])]
        for image in ['icar-sistema-comercial-backend:latest','icar-sistema-comercial-database:latest']:
            metadata += [image+': '+read_command(['docker','image','inspect','--format','{{.Id}}', image])]
    else:
        metadata += ['BD: ninguna; DATABASE_HOST=127.0.0.1 DATABASE_PORT=1 DATABASE_NAME=icar_td_unit_no_database; dobles de persistencia.']
    (dest/'entorno.txt').write_text(sanitize('\n'.join(metadata)+'\n'))
    (dest/'comando.txt').write_text('\n'.join(command(c) for c in job['commands'])+'\n')
    outputs=[]; parts=[]; begin=time.monotonic()
    for args in job['commands']:
        print(f"INICIO {job['evidence']}: {command(args)}",flush=True)
        start=time.monotonic()
        proc=subprocess.Popen(args,cwd=ROOT,env=ENV,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,start_new_session=True)
        try:
            raw,_=proc.communicate(timeout=1200)
        except subprocess.TimeoutExpired:
            os.killpg(proc.pid,signal.SIGTERM)
            raw,_=proc.communicate(timeout=30)
            raw+='\nTiempo máximo del auxiliar alcanzado (1200 s).\n'
        output=sanitize(raw); outputs.append(output)
        parts.append({'command':args,'exit_code':proc.returncode,'duration_seconds':round(time.monotonic()-start,3)})
        print(f"FIN {job['evidence']}: código {proc.returncode}, {parts[-1]['duration_seconds']} s",flush=True)
    log=''.join(outputs)
    (dest/'salida.log').write_text(log)
    # Copias locales de diagnósticos que el ejecutor guarda fuera de la carpeta académica.
    matches=re.findall(r'Logs: (.+)|Evidencia: (.+)',log)
    for match in matches:
        source=Path(next(x for x in match if x).strip())
        if source.is_dir() and ROOT/'output/acceptance' in source.parents:
            target=dest/'diagnosticos'; target.mkdir(exist_ok=True)
            for p in source.glob('*.log'):
                (target/p.name).write_text(sanitize(p.read_text()))
    jsonfile=dest/'vitest.json'
    if jsonfile.exists(): jsonfile.write_text(sanitize(jsonfile.read_text()))
    result={**job,'commit':head,'started':started,'finished':now(),'duration_seconds':round(time.monotonic()-begin,3),'parts':parts,
            'exit_code':next((p['exit_code'] for p in parts if p['exit_code']),0)}
    (dest/'resultado.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    capture=[f'Commit {head[:7]} | {started}', *[command(c) for c in job['commands']], *log.splitlines()[-25:]]
    (dest/'captura.txt').write_text('\n'.join(capture)+'\n')

if __name__=='__main__':
    (OUT/'plan-ejecucion.json').write_text(json.dumps(JOBS,ensure_ascii=False,indent=2)+'\n')
    selected=sys.argv[1:]
    for job in JOBS:
        if not selected or job['kind'] in selected or job['evidence'] in selected:
            execute(job)
