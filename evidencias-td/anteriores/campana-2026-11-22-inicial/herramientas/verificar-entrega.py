"""Comprueba coherencia de la entrega sin ejecutar nuevas pruebas de aplicación."""
from pathlib import Path
from collections import Counter
from urllib.parse import unquote
import csv, json, re
from ejecutar import ROOT, OUT, now, sanitize

errors=[]; rows=[]; link_count=0
for i in range(1,7):
    folder=OUT/f'I{i}'
    for name in ['casos-5.2.csv','tabla-5.4.md','evidencias-5.5.md','manual-pendiente.md','cobertura/coverage-summary.json','cobertura/resumen.md']:
        if not (folder/name).is_file(): errors.append(f'Falta I{i}/{name}')
    rows.extend(list(csv.DictReader((folder/'casos-5.2.csv').open())))
ids=[int(row['caso'].split('-')[1]) for row in rows]
if sorted(ids)!=list(range(1,138)): errors.append('Los CSV no contienen exactamente CP-01 a CP-137 sin duplicados.')
for row in rows:
    if row['estado'] not in ['Aprobado','Fallido','Bloqueado','Diseñado']: errors.append('Estado inválido '+row['caso'])
    if row['estado']=='Aprobado' and (not row['prueba_automatizada'] or not row['suite_evidencia']): errors.append('Aprobación sin fuente '+row['caso'])

for p in OUT.rglob('*.md'):
    if 'anteriores' in p.parts: continue
    text=p.read_text()
    for target in re.findall(r'\]\(([^)]+)\)',text):
        if target.startswith(('http:','https:','#')):continue
        target=target.split('#')[0]
        resolved=(p.parent/unquote(target)).resolve()
        link_count+=1
        if not resolved.exists():errors.append(f'Enlace inexistente {p.relative_to(OUT)} -> {target}')
    if '[OCULTO]ion' in text or '[OCULTO]os' in text: errors.append('Ocultación excesiva '+str(p.relative_to(OUT)))

execution_count=0
for p in OUT.glob('**/resultado.json'):
    if 'anteriores' in p.parts:continue
    execution_count+=1
    d=json.loads(p.read_text()); folder=p.parent
    for name in ['comando.txt','entorno.txt','salida.log','resumen.md','captura.txt']:
        if not (folder/name).is_file():errors.append('Falta '+str(folder/name))
    capture=(folder/'captura.txt').read_text().splitlines()
    expected=(folder/'salida.log').read_text().splitlines()[-25:]
    if capture[-len(expected):]!=expected:errors.append('Captura no corresponde al log '+d['evidence'])
    if len(capture)>30:errors.append('Captura supera 30 líneas '+d['evidence'])
    if sanitize((folder/'salida.log').read_text())!=(folder/'salida.log').read_text():errors.append('Log requiere ocultación adicional '+d['evidence'])
    if d['kind']=='unit':
        results=json.loads((folder/'vitest.json').read_text())
        if results['numPassedTests']+results['numFailedTests']+results['numPendingTests']!=results['numTotalTests']:
            errors.append('Totales Vitest inconsistentes '+d['evidence'])

global_cov=json.loads((OUT/'transversal/regresion-backend/coverage/coverage-summary.json').read_text())
for p in [OUT/f'I{i}/cobertura/coverage-summary.json' for i in range(1,7)]:
    subset=json.loads(p.read_text())
    for key,value in subset.items():
        if key!='total' and global_cov.get(key)!=value:errors.append('Cobertura derivada alterada '+key)
    for metric in ['lines','branches','functions','statements']:
        for field in ['total','covered','skipped']:
            if subset['total'][metric][field]!=sum(v[metric][field] for k,v in subset.items() if k!='total'):
                errors.append('Total de cobertura incorrecto '+str(p))
integrity=json.loads((OUT/'verificacion-final/integridad-originales.json').read_text())
if not all(r['sin_cambios'] for r in integrity['archivos']): errors.append('Hubo cambios en originales.')
clean=json.loads((OUT/'verificacion-final/limpieza.json').read_text())
if not clean['limpieza_confirmada'] or clean['entornos_verificados']!=11: errors.append('Limpieza no confirmada.')
result={'fecha':now(),'grupos_evidencia':execution_count,'casos':len(rows),'estados':dict(Counter(r['estado'] for r in rows)),
        'enlaces_locales_verificados':link_count,'archivos_originales_sin_cambios':len(integrity['archivos']),
        'limpieza_confirmada':clean['limpieza_confirmada'],'errores':errors,'aprobado':not errors}
(OUT/'verificacion-final/validacion-entrega.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False,indent=2))
raise SystemExit(1 if errors else 0)
