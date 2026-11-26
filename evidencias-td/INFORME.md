# Informe de ejecución ICAR

Las suites actualizadas aprobaron: **I4, 47 comprobaciones; flujo unificado, 22 comprobaciones**. Se probaron en bases descartables separadas, sin envío real de WhatsApp. La versión es el commit base `fbad7a810a238ced4a38badbf2dde9d29edb3213` **más cambios sin commit en dos scripts de aceptación**; los hashes y el diff están en [version-probada.json](revisiones/vehicle-dispatch-2026-11-22/R2/version-probada.json).

Se conservó la [campaña inicial completa](anteriores/campana-2026-11-22-inicial/INFORME.md), con manifiesto SHA-256. Sus logs originales siguen también en I4/E01-iteration-four y transversal/flujo-unificado. El intento intermedio R1 se conserva y no se contabiliza como aprobación.

## Resultados vigentes y anteriores

| Suite | Ejecución inicial | Intento R1 | Ejecución vigente |
|---|---|---|---|
| I4 | 12 aprobadas; fallo por contrato antiguo de rutas | [16 aprobadas; 1 fallo](revisiones/vehicle-dispatch-2026-11-22/R1/I4-E01/resumen.md) | [47 aprobadas; 0 fallidas](revisiones/vehicle-dispatch-2026-11-22/R2/I4-E01/resumen.md) |
| Flujo unificado | 6 aprobadas; fallo por contrato antiguo de rutas | [13 aprobadas; 1 fallo](revisiones/vehicle-dispatch-2026-11-22/R1/TR-WF/resumen.md) | [22 aprobadas; 0 fallidas](revisiones/vehicle-dispatch-2026-11-22/R2/TR-WF/resumen.md) |

Se mantienen 18 grupos de evidencia en el resumen vigente: todos tienen una ejecución aprobada; 16 provienen de la campaña inicial y 2 de la repetición R2. No significa que todas las pruebas se hayan repetido en esta revisión. La cobertura sigue siendo la medición V8 de la campaña inicial.

También se ejecutó [calidad backend](revisiones/vehicle-dispatch-2026-11-22/calidad-backend/resumen.md): tamaño, compilación, tipos, 180 pruebas Vitest en 44 archivos y 10 pruebas node:test, todo aprobado. No se suman esas regresiones a las suites enfocadas como casos únicos.

## Cambios de las suites y validaciones conservadas

- Ambas crean y entregan un despacho, y envían vehicleDispatchId al crear rutas. Se verifica que vehículo y responsable se derivan de esa asignación.
- I4 exige 422 para despacho pendiente y 400 para campos manuales ajenos al contrato. Se verifica que las validaciones no asignaron la preparación antes de la solicitud válida.
- La carga de 20 kg sigue excediendo un vehículo de 15 kg y bloquea la planificación con 422. No se modifica el stock ni la capacidad para eludir ese control.
- CP-68 ahora exige 409 al intentar sustituir el vehículo en custodia. La alternativa válida cancela con historial, devuelve el vehículo, crea otro despacho, vuelve a traspasar la preparación desde Almacén y reasigna conservando sus 20 kg.
- CP-78, CP-162 y CP-164 siguen el cierre vigente: sin devolución, el repartidor finaliza y liquida; con devolución, se bloquea el cierre antes de enviarla y recibirla, Almacén ingresa el físico y el repartidor finaliza después. Se comprueba que reenviar no duplica la orden de retorno y se conserva el rechazo de segunda recepción.
- Se mantienen las aserciones de concurrencia de salida (201 y 409), permisos de repartidor ajeno, cantidades, reservas, venta automática, retornos e historial. No se usa una lista de respuestas alternativas ni se omiten escenarios.
- I4 conserva sus 46 identificadores y agrega DV-CONTRATO. Los textos de los cuatro casos de custodia se actualizaron: el alcance no es idéntico al histórico. WF-01 a WF-22 mantienen sus aserciones y añaden controles de despacho y cero intentos globales de envío.

## Intentos fallidos conservados

**I4-E01-R1**, 2026-11-22T17:59:27-04:00:

```text
AssertionError [ERR_ASSERTION]: reasignar pedido al nuevo despacho: se esperaba HTTP 201, se recibió 409: {"statusCode":409,"error":"Conflict","message":"Almacén debe entregar la preparación a Distribución antes de asignarla a una ruta","path":"/api/distribution-routes","timestamp":"2026-11-22T21:59:42.661Z"}
```

[Log íntegro](revisiones/vehicle-dispatch-2026-11-22/R1/I4-E01/salida.log).

**TR-WF-R1**, 2026-11-22T17:59:43-04:00:

```text
AssertionError [ERR_ASSERTION]: mensaje único PEDIDO_RECIBIDO
```

[Log íntegro](revisiones/vehicle-dispatch-2026-11-22/R1/TR-WF/salida.log).

El fallo inicial de ambas suites fue HTTP 400 por campos de ruta obsoletos. En R1, I4 expuso la necesidad de repetir el traspaso después de cancelar; el flujo detectó cero mensajes encolados porque la base nueva no tenía canal configurado. R2 completó esas precondiciones conservando las aserciones. No se modificó la aplicación para hacer pasar las pruebas.

## Casos de la tesis

Los 137 casos quedan clasificados: **77 Aprobados, 0 Bloqueados, 60 Diseñados y 0 Fallidos**. Los 12 anteriormente bloqueados se respaldan ahora con las salidas completas. CP-88 se completa con la proyección e historial WF-11. Los casos con evidencia parcial siguen sin aprobarse.

| Iteración | Aprobados | Bloqueados | Diseñados | Pendientes |
|---|---:|---:|---:|---:|
| [I1](I1/casos-5.2.csv) | 12 | 0 | 0 | 0 |
| [I2](I2/casos-5.2.csv) | 19 | 0 | 1 | 1 |
| [I3](I3/casos-5.2.csv) | 20 | 0 | 2 | 2 |
| [I4](I4/casos-5.2.csv) | 15 | 0 | 11 | 11 |
| [I5](I5/casos-5.2.csv) | 6 | 0 | 20 | 20 |
| [I6](I6/casos-5.2.csv) | 5 | 0 | 26 | 26 |

Las listas manuales conservan los resultados esperados originales. Siguen pendientes DOM-04 a DOM-08 fuera de los 137 CP, revisión visual de interfaz/documentos y escenarios de cobros no cubiertos. CP-20 (24 horas frente a cierre configurable), CP-36 (producto frente a presentación) y CP-106 (límite histórico anterior a I6) requieren conciliación con la tesis. Una suite aprobada no acredita todos los CP de su iteración.

## Cobertura y procedencia

La cobertura V8 previamente medida permanece: **líneas 1574/6906 (22,79 %), ramas 857/3774 (22,70 %), funciones 462/1693 (27,28 %)**. No se volvió a medir: esta revisión modifica únicamente scripts de aceptación y documentos de evidencia. No incorpora aceptación HTTP, node:test ni pruebas visuales. [HTML original](transversal/regresion-backend/coverage/index.html).

La comparación con el 2 de noviembre se mantiene en el informe inicial: I4 tenía 46 reglas documentadas; ahora conserva sus identificadores adaptados y añade DV-CONTRATO. El flujo vuelve a alcanzar las 22 comprobaciones históricas. La regresión mantiene 180 pruebas en 44 archivos frente a 166/38 históricos.

## Aislamiento, preservación y límites

Se utilizaron cuatro bases nuevas (dos intentos por suite), con PostgreSQL tmpfs, red interna y sin puertos publicados. NOTIFICATION_WORKER_ENABLED=false permaneció obligatorio. El flujo utiliza un canal sintético con URL https://127.0.0.1:9/messages y credencial ficticia exclusivamente para probar el encolado; ninguna llamada manual de envío se ejecutó. WF-16 y la aserción final verificaron ausencia de intentos de envío, incluida toda la base al finalizar.

La [verificación de la revisión](revisiones/vehicle-dispatch-2026-11-22/verificacion-final.json) registra limpieza de los cuatro entornos, integridad de las evidencias previas y los únicos dos archivos de código cambiados. Las aplicaciones, dependencias y migraciones no se modificaron. No se hizo commit ni push. Las capturas son textos, como en la campaña inicial; no se afirma inspección visual.
