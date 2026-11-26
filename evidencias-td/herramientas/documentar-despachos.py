"""Actualiza documentos derivados; las ejecuciones originales y el archivo inicial son inmutables."""
from collections import Counter
from pathlib import Path
import copy, csv, json, re, sys
from ejecutar import ROOT, OUT
from correspondencia import MAP

revision=sys.argv[1]
REV=OUT/'revisiones/vehicle-dispatch-2026-11-22'
ARCHIVE=OUT/'anteriores/campana-2026-11-22-inicial'
def save(p,text): p.parent.mkdir(parents=True,exist_ok=True); p.write_text(text)
def relative(p): return str(p.relative_to(OUT))
def load(p):
    d=json.loads(p.read_text());d['path']=p.parent;d['log']=(p.parent/'salida.log').read_text()
    d['markers']=dict(re.findall(r'^✓ (\S+) (.+)$',d['log'],re.M))
    d['passed']=len(d['markers']);d['failed']=int(bool(d['exit_code']))
    failure=re.search(r'(?:Fallo de aceptación: )?(AssertionError[^\n]+)',d['log'])
    d['failure']=failure.group(1) if failure else ''
    return d
attempts=[load(p) for p in sorted(REV.glob('R*/*/resultado.json'))]
latest={key:load(REV/revision/key/'resultado.json') for key in ['I4-E01','TR-WF']}
assert all(not d['exit_code'] for d in latest.values()), 'No publicar aprobación si las ejecuciones seleccionadas fallaron.'
for d in attempts:
    body=f"# {d['evidence']}: {d['label']}\n\n- Resultado: {d['passed']} comprobaciones aprobadas; {d['failed']} aserciones fallidas.\n- Código de salida: {d['exit_code']}.\n- Inicio: {d['started']}; fin: {d['finished']} (America/La_Paz).\n- Duración: {d['duration_seconds']} s.\n- Commit base: `{d['commit']}` **con cambios sin commit en las suites**.\n- Versión exacta: [hashes de fuentes y diff](../version-probada.json).\n- Archivo: `{d['files'][0]}`.\n- Omitidas: el ejecutor no informa este contador; una interrupción no equivale a omisión voluntaria.\n\nComando:\n\n```text\n"+(d['path']/'comando.txt').read_text()+'```\n'
    if d['failure']:body+='\nFallo conservado:\n\n```text\n'+d['failure']+'\n```\n'
    body+='\n[Salida completa](salida.log) · [Texto de captura](captura.txt). No se sobrescribieron intentos anteriores. Cada repetición usó PostgreSQL descartable, red interna y trabajador de WhatsApp desactivado.\n'
    if d['exit_code']:body+='\nEsta ejecución se interrumpió en la aserción indicada. Sólo se acreditan las comprobaciones registradas antes del fallo; los ajustes y resultados de R2 no se atribuyen a este intento. Consultar los hashes y el diff propios de esta revisión.\n'
    elif d['base_evidence']=='I4-E01':body+='\nSe conservan los 46 identificadores previos y se agrega DV-CONTRATO. CP-68, CP-78, CP-162 y CP-164 se adaptan al contrato de custodia: vehículo inmutable en la ruta, reasignación auditada, envío/recepción de retornos y cierre final por el repartidor. Se conservan los controles de carga, stock, permisos, concurrencia y devoluciones; no se aceptan códigos HTTP alternativos para ocultar fallos.\n'
    else:body+='\nWF-01 a WF-22 conservan sus aserciones previas. Se crea un despacho y se verifica la derivación de vehículo/responsable. El canal ficticio habilita el encolado hacia una URL local sin proveedor; el trabajador sigue desactivado. La aserción final exige cero registros en notificaciones_intentos de toda la base.\n'
    save(d['path']/'resumen.md',body)

quality=json.loads((REV/'calidad-backend/resultado.json').read_text())
save(REV/'calidad-backend/resumen.md',f"# REV-CALIDAD\n\nSe ejecutó `npm --prefix backend run calidad` con código {quality['exit_code']}, desde {quality['started']} hasta {quality['finished']}.\n\nSe aprobaron tamaño (524 archivos), compilación, tipos, 180 pruebas Vitest en 44 archivos y 10 pruebas node:test (4 recuperación, 6 bootstrap). No se ejecutaron operaciones administrativas sobre una base real.\n\n[Log](salida.log) · [Entorno](entorno.txt). Las dos suites de aceptación se verifican por separado.\n")

ROWS=[]
for i in range(1,7): ROWS.extend(csv.DictReader((ARCHIVE/f'I{i}/casos-5.2.csv').open()))
notes={
66:'El script comprueba coordenadas, pero no renderiza ni inspecciona visualmente los puntos del mapa.',
68:'El CP-68 de la suite ahora protege la asignación del despacho y valida reasignación; no ensaya una secuencia incompleta.',
72:'I4 verificó por HTTP el rechazo de una visita ajena y su ausencia en my-route; falta la consulta por identificador de una ruta ajena con respuesta 403.',
74:'Se verificaron entrega parcial y cantidades; no se ejecutó el intento negativo sin observación.',
75:'Se verificaron rechazo y retorno total; falta comprobar el requisito negativo de observación.',
88:'Se observaron la proyección pública y el historial completo desde Borrador hasta Entregado en WF-11.',
97:'WF-14 comprueba mensajes principales únicos después de refrescar seguimiento; no repite explícitamente un mismo identificador de evento.',
112:'Se comprobaron emisiones contado/crédito en I4; la unitaria addDays es evidencia complementaria.',
137:'Se completó entrega y venta en I4, pero I6 pagó parcialmente y anuló. Sigue sin ejecutarse el recorrido con pago parcial y pago total consecutivos.'}
for row in ROWS:
    number=int(row['caso'][3:]);spec=copy.deepcopy(MAP[number]);key=spec['evidence']
    if number in notes:row['observacion']=notes[number]
    if number==88:spec.update(mode='complete',markers=['WF-11'])
    if key not in latest:continue
    d=latest[key];observed=[];missing=[]
    for marker in spec['markers']:
        if marker in d['markers']:observed.append(f'✓ {marker} {d["markers"][marker]}')
        else:missing.append(marker)
    assert not missing, (number,missing)
    row['prueba_automatizada']='; '.join(observed)
    row['suite_evidencia']=d['evidence'];row['archivo']='; '.join(d['files'])
    row['resultado_obtenido']='Salida registrada: '+'; '.join(observed)
    row['estado']='Aprobado' if spec['mode']=='complete' else 'Diseñado'
    if row['estado']=='Diseñado':row['resultado_obtenido']+='; evidencia parcial, sin aprobación del caso completo.'
    note=notes.get(number,spec['note'])
    row['observacion']='correspondencia inferida por comportamiento y aserciones. '+note
    row['observacion']+=f' Fuente vigente: {d["evidence"]}; la ejecución inicial fallida permanece conservada.'

RANGES={1:range(1,13),2:range(13,33),3:range(33,55),4:range(55,81),5:range(81,107),6:range(107,138)}
CP={int(n):(a,e) for n,a,e in re.findall(r'^\| CP-(\d+) \| (.*?) \| (.*?) \|$',(ROOT/'instrucciones-agente-evidencias-ICAR.md').read_text(),re.M)}
for i,nums in RANGES.items():
    selected=[r for r in ROWS if int(r['caso'][3:]) in nums]
    with (OUT/f'I{i}/casos-5.2.csv').open('w',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=list(selected[0]));writer.writeheader();writer.writerows(selected)
    if i not in [4,5,6]:continue
    text=f'# Casos pendientes de I{i}\n\nLista actualizada con I4-E01-{revision} y TR-WF-{revision}. Las acciones y expectativas se conservan literalmente. Se debe recrear un entorno descartable; no se usará la instancia operativa ni se enviará WhatsApp real.\n'
    role={4:'Almacén, Distribución y repartidor asignado; usuario ajeno para controles de acceso',5:'Cliente ficticio, visitante público y operador con permisos de seguimiento/mensajería',6:'Caja/Comercialización y clientes ficticios; usuario sin permiso para rechazos'}[i]
    data={4:'Pedido confirmado, preparación, vehículo con despacho activo y rutas sintéticos; usar vehicleDispatchId.',5:'Pedido/enlaces sintéticos, proveedor simulado y trabajador desactivado. Nunca usar credenciales o destinatarios reales.',6:'Clientes A/B, ventas y cobros sintéticos. CP-120/121: Bs 540 con pagos Bs 300/Bs 240. Antigüedad: cortes 30/60/90/91.'}[i]
    for row in selected:
        if row['estado']=='Aprobado':continue
        action,expected=CP[int(row['caso'][3:])]
        text+=f"\n## {row['caso']} — {row['estado']}\n\n- [ ] Ejecutar y conservar evidencia.\n- Rol: {role}.\n- Datos: {data}\n- Acción original: {action}\n- Resultado esperado original: {expected}\n- Motivo pendiente: {row['observacion']}\n- Evidencia relacionada: {row['suite_evidencia'] or 'no localizada'}.\n- Resultado obtenido: ____________________\n- Estado, fecha, responsable y evidencia: ____________________\n"
    save(OUT/f'I{i}/manual-pendiente.md',text)

d=latest['I4-E01']; link=relative(d['path'])
original=(ARCHIVE/'I4/tabla-5.4.md').read_text().splitlines();table=[]
for line in original:
    if line.startswith('| Aceptación |') and 'iteration-four' in line:
        table.append(f"| Aceptación | iteration-four.acceptance.mjs, contrato de despacho vigente | {d['started'][:10]} | {d['commit'][:7]} + cambios sin commit | {d['passed']} aprobadas, 0 fallidas | [{d['evidence']}](../{link}/resumen.md) |")
        table.append('| Aceptación histórica | I4 inicial | 2026-11-22 | fbad7a8 | 12 aprobadas; interrupción al crear ruta | [I4-E01](E01-iteration-four/resumen.md) |')
    else:table.append(line)
save(OUT/'I4/tabla-5.4.md','\n'.join(table)+'\n')
coverage=(ARCHIVE/'I4/evidencias-5.5.md').read_text().split('**Cobertura.**',1)[1].split('\nEl [flujo unificado',1)[0]
prose=f"Se registró una nueva ejecución de I4 con el contrato vigente de despacho. Las evidencias iniciales y el intento intermedio se conservan separados de la ejecución aprobada.\n\n**Figura [n]. Salida de I4 con despacho de vehículo.**\n\n[Texto para captura](../{link}/captura.txt).\n\n*Fuente: [{link}/salida.log](../{link}/salida.log), commit base {d['commit'][:7]} con cambios sin commit, {d['started']}.*\n\nSe registraron {d['passed']} comprobaciones aprobadas y ninguna fallida. Se conservaron los identificadores previos y se añadió DV-CONTRATO; los cambios de custodia se detallan en el resumen. Los casos CP y sus límites figuran en casos-5.2.csv.\n\n[Salida inicial fallida](E01-iteration-four/salida.log) · [Intento intermedio](../revisiones/vehicle-dispatch-2026-11-22/R1/I4-E01/resumen.md) · [Regresión transversal](../transversal/regresion-backend/resumen.md).\n\n**Cobertura.**"+coverage
wf=latest['TR-WF'];wf_link=relative(wf['path'])
prose+=f'\nEl [flujo unificado actualizado](../{wf_link}/resumen.md) aprobó WF-01 a WF-22 y se contabiliza una sola vez.\n'
save(OUT/'I4/evidencias-5.5.md',prose)
for i in [2,3,5]:
    text=(ARCHIVE/f'I{i}/evidencias-5.5.md').read_text()
    text=re.sub(r'El \[flujo unificado transversal\].*?WF-07 a WF-22\.',f'El [flujo unificado actualizado](../{wf_link}/resumen.md) aprobó WF-01 a WF-22 en una nueva ejecución; su salida inicial fallida permanece conservada.',text)
    save(OUT/f'I{i}/evidencias-5.5.md',text)
save(OUT/'I6/evidencias-5.5.md',(ARCHIVE/'I6/evidencias-5.5.md').read_text()+f'\nLa [repetición de I4](../{link}/resumen.md) aporta evidencia de venta automática desde entrega completa y parcial y de vencimientos contado/crédito (CP-107, CP-110 y CP-112). No reemplaza las pruebas de cobros pendientes.\n')

summary=json.loads((ARCHIVE/'resumen-maquina.json').read_text())
for key,d in latest.items():summary['suites'][key].update(exit_code=d['exit_code'],passed=d['passed'],failed=d['failed'],duration_seconds=d['duration_seconds'],evidencia_vigente=d['evidence'],carpeta=relative(d['path']))
counts=Counter(r['estado'] for r in ROWS)
per={str(i):dict(Counter(r['estado'] for r in ROWS if int(r['caso'][3:]) in nums)) for i,nums in RANGES.items()}
summary.update(casos=dict(counts),por_iteracion=per,revision_vigente=revision,nota='Se sustituyen únicamente las referencias vigentes de I4/TR-WF; las ejecuciones previas permanecen conservadas.')
save(OUT/'resumen-maquina.json',json.dumps(summary,ensure_ascii=False,indent=2)+'\n')

report=f"# Informe de ejecución ICAR\n\nLas suites actualizadas aprobaron: **I4, {latest['I4-E01']['passed']} comprobaciones; flujo unificado, {latest['TR-WF']['passed']} comprobaciones**. Se probaron en bases descartables separadas, sin envío real de WhatsApp. La versión es el commit base `fbad7a810a238ced4a38badbf2dde9d29edb3213` **más cambios sin commit en dos scripts de aceptación**; los hashes y el diff están en [version-probada.json](revisiones/vehicle-dispatch-2026-11-22/{revision}/version-probada.json).\n\nSe conservó la [campaña inicial completa](anteriores/campana-2026-11-22-inicial/INFORME.md), con manifiesto SHA-256. Sus logs originales siguen también en I4/E01-iteration-four y transversal/flujo-unificado. El intento intermedio R1 se conserva y no se contabiliza como aprobación.\n\n## Resultados vigentes y anteriores\n\n| Suite | Ejecución inicial | Intento R1 | Ejecución vigente |\n|---|---|---|---|\n"
for key,label,old in [('I4-E01','I4',12),('TR-WF','Flujo unificado',6)]:
    r1=next(d for d in attempts if d['evidence']==key+'-R1');current=latest[key]
    report+=f"| {label} | {old} aprobadas; fallo por contrato antiguo de rutas | [{r1['passed']} aprobadas; {r1['failed']} fallo]({relative(r1['path'])}/resumen.md) | [{current['passed']} aprobadas; 0 fallidas]({relative(current['path'])}/resumen.md) |\n"
report+='\nSe mantienen 18 grupos de evidencia en el resumen vigente: todos tienen una ejecución aprobada; 16 provienen de la campaña inicial y 2 de la repetición R2. No significa que todas las pruebas se hayan repetido en esta revisión. La cobertura sigue siendo la medición V8 de la campaña inicial.\n\nTambién se ejecutó [calidad backend](revisiones/vehicle-dispatch-2026-11-22/calidad-backend/resumen.md): tamaño, compilación, tipos, 180 pruebas Vitest en 44 archivos y 10 pruebas node:test, todo aprobado. No se suman esas regresiones a las suites enfocadas como casos únicos.\n\n## Cambios de las suites y validaciones conservadas\n\n- Ambas crean y entregan un despacho, y envían vehicleDispatchId al crear rutas. Se verifica que vehículo y responsable se derivan de esa asignación.\n- I4 exige 422 para despacho pendiente y 400 para campos manuales ajenos al contrato. Se verifica que las validaciones no asignaron la preparación antes de la solicitud válida.\n- La carga de 20 kg sigue excediendo un vehículo de 15 kg y bloquea la planificación con 422. No se modifica el stock ni la capacidad para eludir ese control.\n- CP-68 ahora exige 409 al intentar sustituir el vehículo en custodia. La alternativa válida cancela con historial, devuelve el vehículo, crea otro despacho, vuelve a traspasar la preparación desde Almacén y reasigna conservando sus 20 kg.\n- CP-78, CP-162 y CP-164 siguen el cierre vigente: sin devolución, el repartidor finaliza y liquida; con devolución, se bloquea el cierre antes de enviarla y recibirla, Almacén ingresa el físico y el repartidor finaliza después. Se comprueba que reenviar no duplica la orden de retorno y se conserva el rechazo de segunda recepción.\n- Se mantienen las aserciones de concurrencia de salida (201 y 409), permisos de repartidor ajeno, cantidades, reservas, venta automática, retornos e historial. No se usa una lista de respuestas alternativas ni se omiten escenarios.\n- I4 conserva sus 46 identificadores y agrega DV-CONTRATO. Los textos de los cuatro casos de custodia se actualizaron: el alcance no es idéntico al histórico. WF-01 a WF-22 mantienen sus aserciones y añaden controles de despacho y cero intentos globales de envío.\n\n## Intentos fallidos conservados\n'
for d in attempts:
    if d['exit_code']:
        report+=f"\n**{d['evidence']}**, {d['started']}:\n\n```text\n{d['failure']}\n```\n\n[Log íntegro]({relative(d['path'])}/salida.log).\n"
report+='\nEl fallo inicial de ambas suites fue HTTP 400 por campos de ruta obsoletos. En R1, I4 expuso la necesidad de repetir el traspaso después de cancelar; el flujo detectó cero mensajes encolados porque la base nueva no tenía canal configurado. R2 completó esas precondiciones conservando las aserciones. No se modificó la aplicación para hacer pasar las pruebas.\n\n## Casos de la tesis\n\n'
report+=f"Los 137 casos quedan clasificados: **{counts['Aprobado']} Aprobados, {counts['Bloqueado']} Bloqueados, {counts['Diseñado']} Diseñados y {counts['Fallido']} Fallidos**. Los 12 anteriormente bloqueados se respaldan ahora con las salidas completas. CP-88 se completa con la proyección e historial WF-11. Los casos con evidencia parcial siguen sin aprobarse.\n\n| Iteración | Aprobados | Bloqueados | Diseñados | Pendientes |\n|---|---:|---:|---:|---:|\n"
for i in RANGES:
    c=Counter(per[str(i)]);report+=f"| [I{i}](I{i}/casos-5.2.csv) | {c['Aprobado']} | {c['Bloqueado']} | {c['Diseñado']} | {c['Bloqueado']+c['Diseñado']} |\n"
report+='\nLas listas manuales conservan los resultados esperados originales. Siguen pendientes DOM-04 a DOM-08 fuera de los 137 CP, revisión visual de interfaz/documentos y escenarios de cobros no cubiertos. CP-20 (24 horas frente a cierre configurable), CP-36 (producto frente a presentación) y CP-106 (límite histórico anterior a I6) requieren conciliación con la tesis. Una suite aprobada no acredita todos los CP de su iteración.\n\n## Cobertura y procedencia\n\nLa cobertura V8 previamente medida permanece: **líneas 1574/6906 (22,79 %), ramas 857/3774 (22,70 %), funciones 462/1693 (27,28 %)**. No se volvió a medir: esta revisión modifica únicamente scripts de aceptación y documentos de evidencia. No incorpora aceptación HTTP, node:test ni pruebas visuales. [HTML original](transversal/regresion-backend/coverage/index.html).\n\nLa comparación con el 2 de noviembre se mantiene en el informe inicial: I4 tenía 46 reglas documentadas; ahora conserva sus identificadores adaptados y añade DV-CONTRATO. El flujo vuelve a alcanzar las 22 comprobaciones históricas. La regresión mantiene 180 pruebas en 44 archivos frente a 166/38 históricos.\n\n## Aislamiento, preservación y límites\n\nSe utilizaron cuatro bases nuevas (dos intentos por suite), con PostgreSQL tmpfs, red interna y sin puertos publicados. NOTIFICATION_WORKER_ENABLED=false permaneció obligatorio. El flujo utiliza un canal sintético con URL https://127.0.0.1:9/messages y credencial ficticia exclusivamente para probar el encolado; ninguna llamada manual de envío se ejecutó. WF-16 y la aserción final verificaron ausencia de intentos de envío, incluida toda la base al finalizar.\n\nLa [verificación de la revisión](revisiones/vehicle-dispatch-2026-11-22/verificacion-final.json) registra limpieza de los cuatro entornos, integridad de las evidencias previas y los únicos dos archivos de código cambiados. Las aplicaciones, dependencias y migraciones no se modificaron. No se hizo commit ni push. Las capturas son textos, como en la campaña inicial; no se afirma inspección visual.\n'
save(OUT/'INFORME.md',report)
readme=(ARCHIVE/'README.md').read_text()
save(OUT/'README.md',f"# Estado vigente tras actualizar despachos\n\nSe aprobaron I4 (47) y flujo unificado (22) en la revisión {revision}. [Informe actual](INFORME.md) · [Campaña inicial preservada](anteriores/campana-2026-11-22-inicial/INFORME.md). Los apartados siguientes documentan el reconocimiento inicial; la afirmación de código sin cambios corresponde a aquella campaña. La revisión actual cambia dos scripts, con hashes y diff en revisiones/vehicle-dispatch-2026-11-22.\n\nPara regenerar esta actualización se usa `python3 evidencias-td/herramientas/documentar-despachos.py {revision}`. No se debe ejecutar el generador inicial sobre las revisiones porque no selecciona versiones vigentes.\n\n"+readme)
save(OUT/'indice-pruebas-observadas.csv',(ARCHIVE/'indice-pruebas-observadas.csv').read_text())
with (OUT/'indice-pruebas-observadas.csv').open('a',newline='') as f:
    writer=csv.writer(f)
    for d in attempts:
        for code,title in d['markers'].items():writer.writerow([d['evidence'],d['files'][0],code,'Aprobado',title])
save(REV/'estado-vigente.json',json.dumps({'revision':revision,'evidencias':{k:relative(v['path']) for k,v in latest.items()},'casos':dict(counts),'por_iteracion':per},ensure_ascii=False,indent=2)+'\n')
print(json.dumps(dict(counts),ensure_ascii=False))
