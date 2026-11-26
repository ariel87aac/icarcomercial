"""Construye las tablas académicas exclusivamente desde resultados conservados."""
from pathlib import Path
from collections import Counter
import csv, json, math, re
from ejecutar import ROOT, OUT, sanitize
from correspondencia import MAP

RESULTS={}
for p in OUT.glob('**/resultado.json'):
    if 'anteriores' in p.parts: continue
    d=json.loads(p.read_text()); d['path']=p.parent; d['log']=(p.parent/'salida.log').read_text()
    d['markers']=re.findall(r'^✓ (\S+) (.+)$', d['log'], re.M)
    d['tests']=[]
    v=p.parent/'vitest.json'
    if v.exists():
        data=json.loads(v.read_text())
        for suite in data['testResults']:
            for test in suite['assertionResults']:
                d['tests'].append({**test,'file':str(Path(suite['name']).relative_to(ROOT))})
        d['passed']=data['numPassedTests']; d['failed']=data['numFailedTests']; d['skipped']=data['numPendingTests']; d['file_count']=len(data['testResults'])
        for key,pattern in [('passed',r'^# pass (\d+)$'),('failed',r'^# fail (\d+)$'),('skipped',r'^# skipped (\d+)$')]:
            d[key]+=sum(map(int,re.findall(pattern,d['log'],re.M)))
    else:
        d['passed']=len(d['markers']) if d['markers'] else None
        d['failed']=1 if d['exit_code'] else 0
        d['skipped']=None
    if d['exit_code']:
        match=re.search(r'(?:Fallo de aceptación: )?(AssertionError[^\n]+)',d['log'])
        d['failure']=match.group(1) if match else 'La ejecución terminó con código distinto de cero; consultar salida.log.'
    else: d['failure']=''
    RESULTS[d['evidence']]=d

def save(path,text):
    path.parent.mkdir(parents=True,exist_ok=True); path.write_text(text)

def display_result(d):
    if d['passed'] is None: return 'Aprobada; el ejecutor no informa recuento de comprobaciones'
    value=f"{d['passed']} aprobadas, {d['failed']} fallidas"
    if d['kind']=='unit': value+=f", {d['skipped']} omitidas"
    elif d['exit_code']: value+='; ejecución interrumpida'
    return value

for evidence,d in RESULTS.items():
    unobserved=''
    if d['kind']=='acceptance' and d['exit_code']:
        source=(ROOT/d['files'][0]).read_text()
        total=len(re.findall(r"passed\(['\"]",source))
        unobserved=f"\n- Marcadores de comprobación no alcanzados: {total-len(d['markers'])}. Incluyen el punto de interrupción; no equivalen a pruebas omitidas informadas por el ejecutor.\n"
    body=f"# {evidence}: {d['label']}\n\n"
    body+=f"- Estado de la suite: {'Aprobada' if not d['exit_code'] else 'Fallida'}.\n- Commit: `{d['commit']}`.\n- Inicio: {d['started']} (America/La_Paz).\n- Fin: {d['finished']}.\n- Duración externa medida: {d['duration_seconds']} s.\n- Archivos: {', '.join('`'+f+'`' for f in d['files'])}.\n- Resultado: {display_result(d)}.\n- Código de salida: {d['exit_code']}.\n"
    body+=f"- Omitidas: {d['skipped'] if d['skipped'] is not None else 'no informado por el ejecutor de aceptación'}.\n"+unobserved
    body+='\nComando exacto:\n\n```text\n'+(d['path']/'comando.txt').read_text()+'```\n'
    if d['failure']: body+='\nFallo conservado:\n\n```text\n'+d['failure']+'\n```\n'
    if d['historical'] is not None:
        historic=f"{d['historical']} reglas documentadas (no se afirma aprobación previa)" if evidence=='I4-E01' else f"{d['historical']} aprobadas"
        body+=f"\nReferencia histórica del 2 de noviembre de 2026: {historic}; ejecución actual: {d['passed']}. No se presupone igualdad de alcance ni se suman ambas ejecuciones.\n"
    if evidence=='I1-E04': body+='\nSe registraron 9 pruebas Vitest y 10 pruebas node:test (4 de recuperación y 6 de bootstrap). Estas últimas usan dobles de persistencia; no se creó una cuenta en producción.\n'
    if evidence=='I3-E06': body+='\nLos dos archivos solicitados contienen actualmente 10 pruebas. La cifra histórica de 19 no se reutiliza ni se interpreta como pérdida de nueve pruebas sin evidencia.\n'
    if evidence in ['I5-E01','I6-E01']: body+='\nLas precondiciones sintéticas se registran en `diagnosticos/precondiciones.log`; no se contabilizan como comprobaciones de la suite. Se usó el archivo de aceptación original sin cambios.\n'
    body+='\nLa salida completa está en `salida.log`. `captura.txt` conserva el encabezado de procedencia y las últimas líneas del log. Los controles de esta suite no acreditan por sí solos todos los casos de la iteración.\n'
    save(d['path']/'resumen.md',body)

MODULES={1:['seguridad','clientes','zonas-reparto'],2:['productos','pedidos','almacen'],3:['produccion'],4:['preparacion','distribucion','resumen'],5:['seguimiento-mensajeria'],6:['ventas-cobranzas']}
COV_ID={1:'I1-E05',2:'I2-E03',3:'I3-E05',4:'I4-E03',5:'I5-E04',6:'I6-E03'}
coverage=json.loads((OUT/'transversal/regresion-backend/coverage/coverage-summary.json').read_text())
def aggregate(entries):
    total={}
    for metric in ['lines','branches','functions','statements']:
        counters={key:sum(e[metric][key] for e in entries) for key in ['total','covered','skipped']}
        counters['pct']=math.floor(counters['covered']/counters['total']*10000)/100 if counters['total'] else 100
        total[metric]=counters
    return total
COV={}
for iteration,modules in MODULES.items():
    folder=OUT/f'I{iteration}/cobertura'; subset={}; rows=[]
    for module in modules:
        entries={k:v for k,v in coverage.items() if f'/src/modulos/{module}/' in k}
        subset.update(entries); totals=aggregate(list(entries.values()))
        rows.append('| '+module+' | '+' | '.join(f"{totals[k]['pct']}% ({totals[k]['covered']}/{totals[k]['total']})" for k in ['lines','branches','functions'])+' |')
    totals=aggregate(list(subset.values())); COV[iteration]=totals
    save(folder/'coverage-summary.json',json.dumps({'total':totals,**subset},indent=2)+'\n')
    reg=RESULTS['TR-REG']
    save(folder/'comando.txt',(reg['path']/'comando.txt').read_text())
    save(folder/'entorno.txt',(reg['path']/'entorno.txt').read_text()+f'Informe derivado para {COV_ID[iteration]}; misma ejecución TR-REG, no una nueva ejecución.\n')
    save(folder/'captura.txt',(reg['path']/'captura.txt').read_text())
    save(folder/'resumen.md',f"# {COV_ID[iteration]}: cobertura I{iteration}\n\nSe midió cobertura V8 de las pruebas unitarias del backend en la ejecución TR-REG, commit `{reg['commit'][:7]}`, {reg['started']}. Se incluyen archivos sin ejecutar mediante `src/**/*.ts`.\n\n| Módulo | Líneas | Ramas | Funciones |\n|---|---|---|---|\n"+'\n'.join(rows)+f"\n\nTotal de los módulos de I{iteration}: líneas {totals['lines']['pct']}%, ramas {totals['branches']['pct']}%, funciones {totals['functions']['pct']}%. Se sumaron contadores, no promedios de porcentajes.\n\n[HTML completo](../../transversal/regresion-backend/coverage/index.html) · [log de origen](../../transversal/regresion-backend/salida.log).\n\n`coverage-summary.json` contiene únicamente los archivos de estos módulos y un total derivado. El original global se conserva en TR-REG. No incluye aceptación HTTP ni node:test; no es cobertura de requisitos ni del frontend. La captura se refiere a la ejecución global, no a una ejecución independiente de esta iteración.\n")

source=(ROOT/'instrucciones-agente-evidencias-ICAR.md').read_text()
CASES={int(n):(action,expected) for n,action,expected in re.findall(r'^\| CP-(\d+) \| (.*?) \| (.*?) \|$',source,re.M)}
assert len(CASES)==137
RANGES={1:range(1,13),2:range(13,33),3:range(33,55),4:range(55,81),5:range(81,107),6:range(107,138)}
ROLES={1:'Administrador y cuentas internas/cliente ficticias según el escenario',2:'Cliente ficticio, Comercialización y Almacén según la acción',3:'Producción con áreas asignadas; Comercialización/Almacén para sus operaciones',4:'Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso',5:'Visitante público, cliente ficticio y operador de mensajería con permisos específicos',6:'Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos'}
DATA={1:'Dos clientes ficticios A/B, usuario activo e inactivo, roles de prueba, domicilio y zona sintéticos.',2:'Clientes de cada tipo, catálogo activo/inactivo, precios y vigencias de prueba, existencias y pedidos independientes.',3:'Pedidos en varios estados/fechas, dos líneas y áreas, presentaciones con diferentes factores y cantidades; base sin datos operativos.',4:'Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.',5:'Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.',6:'Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.'}

def case_row(number):
    spec=MAP[number]; ev=spec['evidence']; d=RESULTS.get(ev); observed=[]; missing=[]; filenames=[]; names=[]
    if d:
        if spec.get('unit'):
            tests=[t for t in d['tests'] if spec['unit'] in t['fullName']]
            assert tests, (number,spec['unit'])
            names=[t['fullName'] for t in tests]; filenames=sorted(set(t['file'] for t in tests))
            observed=[f"{t['status']}: {t['fullName']}" for t in tests]
        else:
            filenames=d['files']
            for marker in spec['markers']:
                lines=[line for line in d['log'].splitlines() if line.startswith('✓ '+marker+' ') or (marker=='PASS:' and line.startswith(marker))]
                if lines: observed.extend(lines); names.extend(lines)
                else: missing.append(marker); names.append(marker+' (no alcanzado)')
    state='Diseñado'
    if spec['mode']=='complete': state='Bloqueado' if missing else 'Aprobado'
    if spec['mode']=='manual': outcome='No se ejecutó el escenario completo; no se localizó una prueba automatizada equivalente.'
    elif observed:
        outcome='Salida registrada: '+'; '.join(observed)
        if spec['mode']=='partial': outcome+='; evidencia parcial, sin aprobación del caso completo.'
    else: outcome='No se alcanzó '+', '.join(missing)+' por la interrupción de '+ev+'.'
    note=spec['note']
    if ev and (ev not in ['I1-E03','I2-E01'] or spec['markers']!=[f'CP-{number:02d}']):
        note='correspondencia inferida por comportamiento y aserciones. '+note
    if state=='Bloqueado': note+=' La suite se detuvo antes de este escenario; no se cuenta como aserción fallida del caso.'
    return dict(caso=f'CP-{number:02d}',prueba_automatizada='; '.join(names),archivo='; '.join(filenames),suite_evidencia=ev,resultado_obtenido=outcome,estado=state,observacion=note.strip())

ROWS={n:case_row(n) for n in CASES}
for iteration,numbers in RANGES.items():
    folder=OUT/f'I{iteration}'; rows=[ROWS[n] for n in numbers]
    with (folder/'casos-5.2.csv').open('w',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=list(rows[0])); writer.writeheader(); writer.writerows(rows)
    manual_text=f'# Casos pendientes de I{iteration}\n\nSe conservan literalmente la acción y expectativa de la tesis. Se debe recrear un entorno descartable con datos sintéticos antes de ejecutar esta lista; los contenedores de esta campaña ya se retiraron. No se utilizará la instancia operativa de localhost:8080.\n\nLos casos con evidencia parcial continúan pendientes: pasar una comprobación relacionada no acredita el escenario completo.\n'
    for n in numbers:
        row=ROWS[n]
        if row['estado']=='Aprobado': continue
        action,expected=CASES[n]
        manual_text+=f"\n## {row['caso']} — {row['estado']}\n\n- [ ] Ejecutar y registrar evidencia.\n- Rol: {ROLES[iteration]}.\n- Datos: {DATA[iteration]}\n- Acción original: {action}\n- Resultado esperado original: {expected}\n- Motivo pendiente: {row['observacion']}\n- Evidencia relacionada: {row['suite_evidencia'] or 'no localizada'}.\n- Resultado obtenido: ____________________\n- Estado, fecha, responsable y evidencia: ____________________\n"
    if iteration==1:
        manual_text+='\n## Domicilios DOM-04 a DOM-08 (matriz complementaria, fuera de CP-01 a CP-137)\n\nDOM-01 a DOM-03 tienen tres unitarias aprobadas en I1-E02, con repositorios simulados; no sustituyen inspección visual.\n'
        scenarios=[('DOM-04','Inactivar el único domicilio activo','El cliente queda sin domicilio seleccionable y no puede completar un pedido nuevo hasta registrar o reactivar uno.'),('DOM-05','Abrir catálogo/pedido con un domicilio inactivo','El selector no ofrece el domicilio inactivo.'),('DOM-06','Abrir carrito/pedido con un domicilio activo predeterminado','Se selecciona automáticamente el domicilio predeterminado.'),('DOM-07','Continuar un borrador cuyo domicilio se inactivó','Se propone el predeterminado activo.'),('DOM-08','Consultar un pedido histórico tras inactivar su domicilio','Se conserva relación y copia histórica de la dirección.')]
        for code,action,expected in scenarios:
            manual_text+=f'\n- [ ] {code}. Rol: cliente ficticio y administrador. Datos: cliente con dos domicilios y pedido histórico sintéticos. Acción: {action}. Esperado: {expected} Resultado obtenido: __________. Evidencia/fecha: __________.\n'
    save(folder/'manual-pendiente.md',manual_text)

save(OUT/'I4/E02-regresion-backend/resumen.md','# I4-E02: referencia a regresión backend\n\nSe ejecutó una sola regresión transversal: [TR-REG](../../transversal/regresion-backend/resumen.md). No se duplica su cómputo en I4.\n')
save(OUT/'I5/E03-whatsapp-real/resumen.md','# I5-E03: WhatsApp real\n\nNo realizada: requiere autorización del autor; en esta campaña se excluyó expresamente todo envío real. El trabajador permaneció desactivado y las redes de aceptación fueron internas. Los resultados simulados no acreditan recepción en un teléfono.\n')
save(OUT/'transversal/frontend/resumen.md','# Pruebas del frontend\n\nNo ejecutada: frontend/package.json y angular.json no configuran un ejecutor de pruebas y no se localizaron archivos spec. No se instalaron dependencias. No se realizó revisión visual; los escenarios de interfaz están en las listas manuales. Compilar no demostraría aceptación visual ni cobertura.\n')

for iteration,numbers in RANGES.items():
    folder=OUT/f'I{iteration}'
    table='| Nivel | Suite o archivo | Fecha | Commit | Resultado registrado | Evidencia |\n|---|---|---|---|---|---|\n'
    prose='Se presentan las salidas conservadas y su procedencia. La correspondencia individual y sus límites se documentan en `casos-5.2.csv`; no se equiparan las comprobaciones históricas con todos los casos de la iteración.\n'
    for ev,d in sorted(RESULTS.items()):
        if not ev.startswith(f'I{iteration}-'): continue
        date=d['started'][:10]; relative=d['path'].relative_to(folder)
        table+=f"| {'Unitarias' if d['kind']=='unit' else 'Aceptación'} | {d['label']} ({', '.join(d['files'])}) | {date} | {d['commit'][:7]} | {display_result(d)} | [{ev}]({relative}/resumen.md) |\n"
        related=[ROWS[n]['caso'] for n in numbers if ROWS[n]['suite_evidencia']==ev]
        prose+=f"\n**Figura [n]. Salida de la suite {d['label']}.**\n\n[Texto para captura]({relative}/captura.txt).\n\n*Fuente: [{relative}/salida.log]({relative}/salida.log), commit {d['commit'][:7]}, {date}.*\n\nSe registraron {display_result(d)}. Casos relacionados: {', '.join(related) or 'matriz complementaria; consultar resumen de alcance'}. La relación incluye escenarios parciales o bloqueados y no implica su aprobación. El log completo se conserva para Anexo [X].\n"
    reg=RESULTS['TR-REG']; totals=COV[iteration]
    table+=f"| Cobertura | V8, módulos de I{iteration}; derivada de TR-REG | {reg['started'][:10]} | {reg['commit'][:7]} | Líneas {totals['lines']['pct']}%; ramas {totals['branches']['pct']}%; funciones {totals['functions']['pct']}% | [{COV_ID[iteration]}](cobertura/resumen.md) |\n"
    if iteration==4: table+=f"| Unitarias | Regresión transversal backend | {reg['started'][:10]} | {reg['commit'][:7]} | 180 aprobadas en 44 archivos, 0 fallidas | [I4-E02 / TR-REG](../transversal/regresion-backend/resumen.md) |\n"
    if iteration==5: table+='| Integración externa | Envío y recepción real de WhatsApp | — | — | No realizada: excluida por el autor | [I5-E03](E03-whatsapp-real/resumen.md) |\n'
    table+='\nNo se suman pruebas repetidas entre suites. Las cifras históricas y diferencias se conservan en cada resumen y en [INFORME.md](../INFORME.md).\n'
    prose+='\n**Cobertura.**\n\n'+(folder/'cobertura/resumen.md').read_text().split('| Módulo |',1)[1].split('\n\n',1)[0].join(['| Módulo |',''])+'\n\n[Detalle de cobertura y fuente](cobertura/resumen.md). La medición corresponde a unitarias del backend y no incluye aceptación HTTP ni frontend.\n'
    if iteration in [2,3,4,5]: prose+='\nEl [flujo unificado transversal](../transversal/flujo-unificado/resumen.md) se registra una sola vez; esta ejecución se interrumpió al crear la ruta y no acredita WF-07 a WF-22.\n'
    save(folder/'tabla-5.4.md',table); save(folder/'evidencias-5.5.md',prose)

# Índice verificable de cada marcador efectivamente observado y cada unitaria.
with (OUT/'indice-pruebas-observadas.csv').open('w',newline='') as f:
    writer=csv.writer(f); writer.writerow(['evidencia','archivo','identificador_o_nombre','estado','salida'])
    for ev,d in sorted(RESULTS.items()):
        for code,title in d['markers']: writer.writerow([ev,d['files'][0],code,'Aprobado',title])
        for t in d['tests']: writer.writerow([ev,t['file'],t['fullName'],t['status'],t['fullName']])

counts={i:Counter(ROWS[n]['estado'] for n in nums) for i,nums in RANGES.items()}
global_counts=Counter(r['estado'] for r in ROWS.values())
report=f"# Informe de ejecución ICAR\n\nSe ejecutaron 18 grupos de evidencia (7 unitarios y 11 de aceptación): 16 aprobaron y 2 se interrumpieron por aserciones. La regresión Vitest registró 180 pruebas aprobadas en 44 archivos, y las pruebas node:test de administrador registraron otras 10 aprobadas en I1-E04; sus alcances se informan por separado. Commit `{RESULTS['TR-REG']['commit']}`. Fechas y horas completas en cada entorno, zona America/La_Paz.\n\nLos 137 casos de la tesis quedaron clasificados: {global_counts['Aprobado']} Aprobados, {global_counts['Fallido']} Fallidos, {global_counts['Bloqueado']} Bloqueados y {global_counts['Diseñado']} Diseñados. Los fallos de suite ocurrieron en preparación de rutas (CP-153 histórico y antes de WF-07), fuera de una equivalencia directa con un CP único del apéndice. Se registran como fallos de suite y se bloquean sus casos dependientes, sin inventar resultados individuales.\n\n## Resumen por iteración\n\nLas cifras siguientes cuentan suites/grupos, no casos únicos ni suma de aserciones. La cobertura se informa aparte, aunque aparece como evidencia en cada iteración.\n\n| Iteración | Suites ejecutadas | Aprobadas | Fallidas | No ejecutadas | Cobertura líneas / ramas / funciones |\n|---|---:|---:|---:|---:|---|\n"
for i in RANGES:
    jobs=[d for ev,d in RESULTS.items() if ev.startswith(f'I{i}-')]; cov=COV[i]
    report+=f"| I{i} | {len(jobs)} | {sum(not d['exit_code'] for d in jobs)} | {sum(bool(d['exit_code']) for d in jobs)} | {1 if i==5 else 0} | {cov['lines']['pct']}% / {cov['branches']['pct']}% / {cov['functions']['pct']}% |\n"
report+='| Transversal | 2 | 1 | 1 | 1 (frontend sin suite) | Global: 22.79% / 22.70% / 27.28% |\n'
report+='\nI4-E02 es referencia a TR-REG, no otra ejecución. La única suite externa excluida en I5 es WhatsApp real. Las siete suites ofrecidas por el ejecutor original y las cuatro adicionales se ejecutaron en bases separadas.\n\n## Fallos conservados\n'
for ev in ['I4-E01','TR-WF']:
    d=RESULTS[ev]; blocked=[r['caso'] for r in ROWS.values() if r['suite_evidencia']==ev and r['estado']=='Bloqueado']
    report+=f"\n### {ev}: {d['label']}\n\nSe registraron {d['passed']} marcadores aprobados antes de detenerse.\n\n```text\n{d['failure']}\n```\n\n[Log completo]({d['folder']}/salida.log). Casos CP bloqueados asociados: {', '.join(blocked)}. Los casos con correspondencia solo parcial permanecen Diseñados y se detallan en los CSV.\n"
report+='\nAmbas suites envían vehicleId, responsibleIds y principalResponsibleId a POST /api/distribution-routes; el DTO vigente exige vehicleDispatchId y rechaza los campos anteriores. Se contrastó backend/src/modulos/distribucion/dto/distribution.dto.ts, CreateDistributionRouteDto. Es una incompatibilidad entre scripts y contrato actual; no demuestra por sí sola un fallo del recorrido mediante la interfaz vigente. No se cambiaron pruebas ni aplicación para ocultarla.\n\n## Comparación con el 2 de noviembre de 2026\n\n| Evidencia | Registro histórico | Ejecución actual |\n|---|---|---|\n'
for ev,d in sorted(RESULTS.items()):
    if d['historical'] is not None:
        historic=f"{d['historical']} reglas documentadas" if ev=='I4-E01' else f"{d['historical']} aprobadas"
        report+=f"| {ev} | {historic} | {display_result(d)} |\n"
report+='| I3-E03 | PASS sin recuento | PASS sin recuento |\n\nRegresión: 166 pruebas en 38 archivos históricamente frente a 180 en 44 actuales. Arquitectura/composición: 19 históricas frente a 10 en los dos archivos actuales; no se presume equivalencia de alcance. Las suites sin referencia cuantitativa no reciben cifras históricas inventadas.\n\n## Casos pendientes para ejecución manual o complementaria\n\n| Iteración | Aprobados | Fallidos | Bloqueados | Diseñados | Total pendiente |\n|---|---:|---:|---:|---:|---:|\n'
for i,ct in counts.items(): report+=f"| [I{i}](I{i}/manual-pendiente.md) | {ct['Aprobado']} | {ct['Fallido']} | {ct['Bloqueado']} | {ct['Diseñado']} | {ct['Bloqueado']+ct['Diseñado']+ct['Fallido']} |\n"
report+='\nAdemás quedan DOM-04 a DOM-08 de la matriz complementaria, fuera de los 137 CP. Cada lista conserva acción/expectativa original y añade rol, datos sintéticos y espacio para resultado. No se realizó revisión visual del frontend ni de PDF/Excel; descargar bytes o compilar no se presentó como inspección visual.\n\n## Diferencias y límites\n\n- No existe manifiesto raíz; se usaron los dos manifiestos npm de las aplicaciones.\n- El proveedor de cobertura ya estaba instalado. Se produjo JSON y HTML sin instalar dependencias.\n- Se añadió infraestructura de evidencia para I1/I4/I5/I6 bajo herramientas, sin editar los scripts originales. I5/I6 requieren fixtures sintéticos; I5 requiere PUBLIC_APP_URL=http://localhost:8080.\n- Seguridad, domicilios y auditoría no son módulos raíz independientes; la asignación real está en README. Resumen se relaciona con I4.\n- Los códigos CP se reutilizan: en I5 CP-81 significa permisos, y en I6 CP-107 también significa permisos. Solo se aprobaron correspondencias por comportamiento.\n- CP-20 de la tesis plantea 24 horas y la prueba comprueba cierre configurable. CP-36 plantea una fila por producto, mientras la prueba preserva presentaciones separadas. CP-106 conserva un límite histórico anterior a I6. Estos casos no se declararon aprobados.\n- I6 tiene 19 comprobaciones aprobadas, pero no cubre por completo los 31 escenarios de la tesis: falta, entre otros, concurrencia/rollback de cobros, pagos exactos del ejemplo, escenarios de permisos y recorrido completo.\n- Cobertura global: líneas 1574/6906 (22.79%), ramas 857/3774 (22.70%), funciones 462/1693 (27.28%). Incluye módulos sin ejecutar. No mide aceptación HTTP, node:test ni requisitos; los porcentajes no se deducen de las 180 pruebas.\n- No hay suite frontend configurada; no se inventó un comando ng test.\n- Pillow no estaba disponible; se entregó captura.txt, sin PNG y sin instalación.\n- El árbol inicial tenía evidencias-td sin seguimiento. El código probado corresponde al commit registrado; los auxiliares/evidencias son cambios sin commit. No se hizo commit ni push.\n- Se corrigió una ocultación excesiva de nombres técnicos en las capturas preliminares. Las unitarias se recapturaron; aceptación se restauró desde sus logs originales conservados en output/acceptance, sin repetir ni modificar aserciones. Las capturas preliminares están identificadas en anteriores y excluidas de los resultados finales.\n\n## Decisiones que quedan para el autor\n\n1. Revisar la asignación de módulos y las diferencias de redacción CP-20, CP-36 y CP-106.\n2. Resolver en una tarea separada la incompatibilidad de creación de rutas de las suites I4/flujo unificado, conservando estos fallos como evidencia de esta campaña.\n3. Ejecutar los casos manuales/complementarios antes de afirmar cobertura completa de los 137 CP.\n\nNo se requiere instalar el proveedor de cobertura. No se solicita autorización para WhatsApp: los envíos reales permanecen excluidos por la instrucción vigente.\n\n## Seguridad y reproducibilidad\n\nSe descartaron variables de conexión heredadas; aceptación usó exclusivamente PostgreSQL temporal con red interna, sin puertos publicados ni trabajador WhatsApp. Las unitarias usaron dobles de persistencia y conexión centinela local. Los originales y hashes de las pruebas, el estado final de Git y la verificación de limpieza se conservan en `verificacion-final/`. Los logs originales de aceptación están copiados y saneados en los directorios diagnosticos de cada evidencia.\n'
save(OUT/'INFORME.md',report)
save(OUT/'resumen-maquina.json',json.dumps({'suites':{ev:{k:d[k] for k in ['label','exit_code','passed','failed','skipped','duration_seconds']} for ev,d in RESULTS.items()},'casos':dict(global_counts),'por_iteracion':{str(k):dict(v) for k,v in counts.items()},'cobertura':{str(k):v for k,v in COV.items()}},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'casos':dict(global_counts),'por_iteracion':{str(k):dict(v) for k,v in counts.items()}},ensure_ascii=False,indent=2))
