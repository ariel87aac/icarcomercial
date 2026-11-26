"""Verifica la revisión y la preservación; Docker se consulta únicamente en modo lectura."""
from collections import Counter
from pathlib import Path
from urllib.parse import unquote
import csv, hashlib, json, re, subprocess
from ejecutar import ROOT, OUT, now, sanitize

REV = OUT/'revisiones/vehicle-dispatch-2026-11-22'
ARCHIVE = OUT/'anteriores/campana-2026-11-22-inicial'
errors = []
def check(condition, message):
    if not condition: errors.append(message)
def digest(path): return hashlib.sha256(path.read_bytes()).hexdigest()
def command(args):
    return subprocess.check_output(args, cwd=ROOT, text=True).strip()
def save(path, value): path.write_text(json.dumps(value, ensure_ascii=False, indent=2)+'\n')

manifest = json.loads((ARCHIVE/'manifest-preservacion.json').read_text())
allowed = {'INFORME.md', 'README.md', 'resumen-maquina.json', 'indice-pruebas-observadas.csv'}
allowed.update(f'I{i}/{name}' for i in [4,5,6] for name in ['casos-5.2.csv','manual-pendiente.md'])
allowed.update(f'I{i}/evidencias-5.5.md' for i in [2,3,4,5,6])
allowed.add('I4/tabla-5.4.md')
changed = []
for record in manifest:
    name, sha = record['archivo'], record['sha256']
    path = ARCHIVE/name
    check(path.is_file() and digest(path)==sha, 'Archivo inicial alterado: '+name)
    live = OUT/name
    if not live.is_file() or digest(live)!=sha:
        changed.append(name)
        check(name in allowed, 'Evidencia anterior sobrescrita: '+name)

version = json.loads((REV/'R2/version-probada.json').read_text())
sources = version['sha256_fuentes']
for name, sha in sources.items(): check(digest(ROOT/name)==sha, 'Fuente distinta de la probada: '+name)
diff = subprocess.check_output(['git','diff','--',*sources], cwd=ROOT)
check(hashlib.sha256(diff).hexdigest()==version['sha256_diff_original'], 'Diff distinto del probado')
tracked = command(['git','diff','HEAD','--name-only']).splitlines()
check(set(tracked)==set(sources), 'Cambios versionados fuera de las dos suites')
check(command(['git','rev-parse','HEAD'])==version['commit_base'], 'Commit base distinto')

checks = []
for args in [['node','--check',name] for name in sources]+[['git','diff','--check']]:
    process = subprocess.run(args, cwd=ROOT, text=True, capture_output=True)
    checks.append({'comando':args,'exit_code':process.returncode,'salida':sanitize(process.stdout+process.stderr)})
    check(process.returncode==0, 'Verificación estática fallida: '+' '.join(args))
save(REV/'verificacion-estatica.json', checks)

rows = []
for i in range(1,7): rows.extend(csv.DictReader((OUT/f'I{i}/casos-5.2.csv').open()))
check(sorted(int(r['caso'][3:]) for r in rows)==list(range(1,138)), 'Matriz incompleta o con duplicados')
states = Counter(r['estado'] for r in rows)
check(states==Counter(Aprobado=77,Diseñado=60), 'Estados de la matriz no esperados')
for row in rows:
    if row['estado']=='Aprobado':
        check(bool(row['prueba_automatizada'] and row['suite_evidencia']), 'Aprobación sin evidencia: '+row['caso'])

attempts, runs, totals = [], [], {}
for path in sorted(REV.glob('R*/*/resultado.json')):
    result = json.loads(path.read_text()); folder = path.parent
    log = (folder/'salida.log').read_text()
    identifiers = re.findall(r'^✓ (\S+) ', log, re.M)
    run = re.search(r'Aceptación aislada: (\S+)', log).group(1)
    runs.append(run)
    attempts.append({'evidencia':result['evidence'],'entorno':run,'exit_code':result['exit_code'],'aprobadas':len(identifiers)})
    check('Entorno temporal retirado.' in log, 'Limpieza no registrada: '+run)
    if folder.parent.name=='R2':
        name = result['files'][0]
        previous = command(['git','show',f"{version['commit_base']}:{name}"])
        previous_ids = re.findall(r"passed\(['\"]([^'\"]+)['\"]", previous)
        check(set(previous_ids)<=set(identifiers), 'Identificadores originales ausentes: '+name)
        expected = 47 if result['base_evidence']=='I4-E01' else 22
        check(result['exit_code']==0 and len(identifiers)==expected, 'Resultado vigente incorrecto: '+name)
        check(len(set(identifiers))==len(identifiers), 'Identificadores duplicados: '+name)
        totals[result['base_evidence']] = {'aprobadas':len(identifiers),'identificadores_previos':len(previous_ids),'previos_conservados':set(previous_ids)<=set(identifiers)}

check(len(runs)==len(set(runs))==4, 'Los intentos no usaron cuatro entornos distintos')
docker_commands = [['docker','ps','-a','--format','{{.Names}}'], ['docker','network','ls','--format','{{.Name}}'], ['docker','volume','ls','--format','{{.Name}}']]
resources = {}
for kind, args in zip(['contenedores','redes','volumenes'], docker_commands):
    names = command(args).splitlines()
    resources[kind] = [n for n in names if any(n==run or n.startswith(run+'-') for run in runs)]
    check(not resources[kind], 'Recursos temporales pendientes: '+kind)

# Crear el destino antes de comprobar los enlaces al propio resultado.
save(REV/'verificacion-final.json', {'estado':'verificando'})
links = 0
for path in OUT.rglob('*.md'):
    if 'anteriores' in path.parts: continue
    for target in re.findall(r'\]\(([^)]+)\)', path.read_text()):
        if target.startswith(('http:','https:','#')): continue
        target = unquote(target.split('#')[0])
        links += 1
        check((path.parent/target).resolve().exists(), f'Enlace inexistente: {path.relative_to(OUT)} -> {target}')

for path in REV.glob('**/resultado.json'):
    folder = path.parent
    for name in ['comando.txt','entorno.txt','salida.log','resumen.md','captura.txt']:
        check((folder/name).is_file(), 'Falta evidencia: '+str(folder/name))
    log = (folder/'salida.log').read_text()
    capture = (folder/'captura.txt').read_text().splitlines()
    tail = log.splitlines()[-25:]
    check(capture[-len(tail):]==tail and len(capture)<=30, 'Captura incoherente: '+str(folder))
    check(sanitize(log)==log, 'Log requiere ocultación adicional: '+str(folder))

quality = json.loads((REV/'calidad-backend/resultado.json').read_text())
check(quality['exit_code']==0, 'Calidad backend fallida')
result = {
    'fecha':now(), 'aprobado':not errors, 'errores':errors,
    'commit_base':version['commit_base'], 'archivos_versionados_modificados':tracked,
    'fuentes_coinciden_con_R2':all(digest(ROOT/p)==sha for p,sha in sources.items()),
    'archivos_iniciales_verificados':len(manifest), 'documentos_derivados_actualizados':changed,
    'restantes_originales_sin_cambios':len(manifest)-len(changed),
    'comprobaciones_vigentes':totals, 'intentos_conservados':attempts,
    'casos':len(rows), 'estados':dict(states), 'enlaces_locales_verificados':links,
    'limpieza_confirmada':all(not v for v in resources.values()),
    'entornos_verificados':len(runs), 'recursos_propios_restantes':resources,
    'comandos_verificacion_limpieza':docker_commands,
    'whatsapp':{'worker':'desactivado','canal_flujo':'ficticio, URL local sin proveedor',
                'verificacion':'WF-16 y aserción final sobre notificaciones_intentos, ejecutadas en TR-WF-R2 con exit_code 0'},
    'calidad_backend_exit_code':quality['exit_code'],
}
save(REV/'verificacion-final.json', result)
print(json.dumps(result, ensure_ascii=False, indent=2))
raise SystemExit(1 if errors else 0)
