# Fragmentos de código — Trabajo Dirigido ICAR

## Reconocimiento inicial

- Fecha y hora: `2026-11-23T01:52:46.522498-04:00` (America/La_Paz).
- Instrucciones aplicadas: `instrucciones-agente-fragmentos-codigo-ICAR.md` y `AGENTS.md` de la raíz.
- Se consultaron la arquitectura vigente y la implementación del flujo unificado. Las fuentes del sistema se trataron como solo lectura.

Salida de `git rev-parse --short HEAD`:

```text
fbad7a8
```

Salida de `git status --porcelain` al iniciar:

```text
 M backend/scripts/iteration-four.acceptance.mjs
 M backend/scripts/order-workflow.acceptance.mjs
?? evidencias-td/
?? instrucciones-agente-fragmentos-codigo-ICAR.md
```

Los dos scripts modificados y los archivos no versionados ya existían al empezar. Por ello, no se puede exigir que la salida absoluta de Git muestre únicamente la carpeta nueva: la comprobación válida es que no aparezca ningún cambio adicional fuera de `evidencias-td/fragmentos/` y que los archivos previos conserven su contenido. Se preservan esos cambios.

## Módulos del backend

Listado de `backend/src/modulos/`:

```text
almacen
clientes
distribucion
pedidos
preparacion
produccion
productos
resumen
seguimiento-mensajeria
seguridad
ventas-cobranzas
zonas-reparto
```

## Estructura confirmada del frontend

Directorios hasta tres niveles bajo `frontend/src/app/`:

```text
frontend/src/app/compartido/
frontend/src/app/compartido/componentes/
frontend/src/app/compartido/componentes/workspace-header/
frontend/src/app/modulos/
frontend/src/app/modulos/almacen/
frontend/src/app/modulos/almacen/dominio/
frontend/src/app/modulos/almacen/presentacion/
frontend/src/app/modulos/clientes/
frontend/src/app/modulos/clientes/dominio/
frontend/src/app/modulos/distribucion/
frontend/src/app/modulos/distribucion/dominio/
frontend/src/app/modulos/distribucion/presentacion/
frontend/src/app/modulos/pedidos/
frontend/src/app/modulos/pedidos/carrito/
frontend/src/app/modulos/pedidos/dominio/
frontend/src/app/modulos/pedidos/presentacion/
frontend/src/app/modulos/preparacion/
frontend/src/app/modulos/preparacion/dominio/
frontend/src/app/modulos/produccion/
frontend/src/app/modulos/produccion/dominio/
frontend/src/app/modulos/produccion/presentacion/
frontend/src/app/modulos/produccion/servicios/
frontend/src/app/modulos/productos/
frontend/src/app/modulos/productos/dominio/
frontend/src/app/modulos/productos/presentacion/
frontend/src/app/modulos/seguimiento-mensajeria/
frontend/src/app/modulos/seguimiento-mensajeria/dominio/
frontend/src/app/modulos/seguimiento-mensajeria/presentacion/
frontend/src/app/modulos/seguridad/
frontend/src/app/modulos/seguridad/auditoria/
frontend/src/app/modulos/seguridad/dominio/
frontend/src/app/modulos/ventas-cobranzas/
frontend/src/app/modulos/ventas-cobranzas/presentacion/
frontend/src/app/nucleo/
frontend/src/app/nucleo/autenticacion/
```

Las rutas de la tabla siguiente son relativas a `frontend/src/app/`; los nombres se contrastaron con los archivos existentes y sus llamadas.

| Iteración | Módulos backend | Carpeta o componente frontend confirmado |
|---|---|---|
| I1 | seguridad, clientes, zonas-reparto | `nucleo/autenticacion/`, `modulos/seguridad/`, `modulos/clientes/`; navegación, clientes, usuarios, roles y zonas en `aplicacion.component.html` y `aplicacion.*.ts`. No existe una carpeta frontend `modulos/zonas-reparto`. |
| I2 | productos, pedidos, almacen | `modulos/productos/presentacion/paginas/catalogo/` (CommercialCatalog), `modulos/pedidos/carrito/cart.service.ts`, `modulos/pedidos/presentacion/` y `modulos/almacen/presentacion/`. |
| I3 | produccion (cruces hacia almacen) | `modulos/produccion/presentacion/paginas/planta/production-tracking.component.*`; planificación, requerimientos y reportes también están bajo `modulos/produccion/presentacion/paginas/`. |
| I4 | preparacion, distribucion, resumen | `modulos/distribucion/presentacion/paginas/gestion/distribution.component.*` integra Preparación y Distribución; `modulos/preparacion/dominio/` contiene contratos. El resumen general se integra en la aplicación raíz; no existe una carpeta frontend `modulos/resumen`. |
| I5 | seguimiento-mensajeria | `modulos/seguimiento-mensajeria/presentacion/paginas/seguimiento-publico/public-tracking.component.ts` y `paginas/configuracion/messaging.component.ts`. |
| I6 | ventas-cobranzas | `modulos/ventas-cobranzas/presentacion/paginas/gestion/commercial.component.ts` (ventas, cobros y cuenta corriente). |

## Criterio de extracción

- Se copiaron líneas originales, conservando caracteres, espacios e indentación. Cada discontinuidad dentro de un archivo se indica con `// ...` o `<!-- ... -->`; los rangos enumeran únicamente líneas originales incluidas.
- Un fragmento puede abarcar varias responsabilidades ubicadas en archivos distintos. En esos casos se mantiene un solo ID y se repite la procedencia por archivo, con bloques separados; no se presenta código de dos archivos como si fuera contiguo.
- El límite de 15–35 líneas se aplica a la suma de todos los bloques de cada ID, incluidos blancos y marcadores de recorte. Los bloques parciales son extractos para lectura, no unidades compilables independientes.
- I5-FE-01 es HTML embebido en un archivo TypeScript; se etiqueta como `html` porque solo se copia el contenido de la plantilla.
- No se reindentaron ni dividieron líneas largas. El ajuste visual de renglones al maquetar la tesis debe conservar los caracteres del código; no se ha validado todavía la paginación de un documento Word o PDF.
- Se comprobó que cada archivo extraído está limpio y coincide con su contenido en HEAD. El commit de cada archivo se obtuvo con `git log -1 --format=%h -- <archivo>`.
- Las pruebas relacionadas son evidencias previas, no ejecuciones de esta tarea. Los códigos CP se refieren a las aserciones de los scripts citados; no se presume igualdad con la numeración de casos de la tesis.
- Para I4 se usa la revisión R2 vigente. Sus scripts tenían cambios sin commit, aunque los archivos de aplicación extraídos están confirmados. Ninguna evidencia de API se presenta como prueba de ejecución del frontend.
- Se revisaron los bloques en busca de secretos. No contienen valores de credenciales, tokens, cadenas de conexión ni teléfonos reales; no fue necesario introducir `[OCULTO]`. Los nombres de variables de token/hash se conservan porque forman parte de la lógica.

## Índice de entregables

- [Texto listo para pegar](fragmentos-3.x.4.md): seis iteraciones, doce subapartados y fragmentos 3.1–3.18.
- [Informe de procedencia, diferencias y preguntas](INFORME.md).
- [Manifiesto de trazabilidad](trazabilidad.json): rangos, texto literal, commits y huellas SHA-256.
- [Reconocimiento inicial](reconocimiento-inicial.json): fecha, estado Git y huellas de archivos previos.
- [Resultado de verificación](verificacion.json).

| ID | Líneas totales | Estado |
|---|---:|---|
| [I1-BE-01](I1-BE-01.md) | 27 | Encontrado |
| [I1-BE-02](I1-BE-02.md) | 34 | Encontrado |
| [I1-FE-01](I1-FE-01.md) | 15 | Encontrado |
| [I2-BE-01](I2-BE-01.md) | 34 | Encontrado |
| [I2-BE-02](I2-BE-02.md) | 35 | Encontrado |
| [I2-FE-01](I2-FE-01.md) | 34 | Encontrado |
| [I3-BE-01](I3-BE-01.md) | 33 | Encontrado con diferencias |
| [I3-BE-02](I3-BE-02.md) | 31 | Encontrado |
| [I3-FE-01](I3-FE-01.md) | 21 | Encontrado con diferencias |
| [I4-BE-01](I4-BE-01.md) | 35 | Encontrado |
| [I4-BE-02](I4-BE-02.md) | 35 | Encontrado |
| [I4-FE-01](I4-FE-01.md) | 35 | Encontrado con diferencias |
| [I5-BE-01](I5-BE-01.md) | 25 | Encontrado |
| [I5-BE-02](I5-BE-02.md) | 27 | Encontrado con diferencias |
| [I5-FE-01](I5-FE-01.md) | 25 | Encontrado |
| [I6-BE-01](I6-BE-01.md) | 34 | Encontrado |
| [I6-BE-02](I6-BE-02.md) | 34 | Encontrado |
| [I6-FE-01](I6-FE-01.md) | 15 | Encontrado con diferencias |

## Búsquedas realizadas

Se utilizó `rg` con vocabulario español e inglés y se adaptaron las rutas sugeridas a los nombres reales. Cada ficha conserva el motivo de selección y las referencias de contraste.

| ID | Términos usados |
|---|---|
| I1-BE-01 | CanActivate, Reflector, permission, permiso, ForbiddenException, customerId |
| I1-BE-02 | isDefault, predetermin, deactivate, inactiv, audit |
| I1-FE-01 | CanActivateFn, canActivate, hasPermission, permissions, router.navigate, auth.can, configurationNavigation |
| I2-BE-01 | confirm, transaction, workflowTransaction, lock, pessimistic, reserv, history |
| I2-BE-02 | replenishment, stock-request, abastecimiento, return, resend, reason, submit |
| I2-FE-01 | draft, borrador, cart, carrito, loadDraft, restore |
| I3-BE-01 | requirement, requerimiento, shortage, faltante, technical, issue, emit, EMITIDA, plannedQuantity |
| I3-BE-02 | deliver, accept, aceptar, receive, stock movement, movimiento, physicalQuantity |
| I3-FE-01 | area, produced, received, filter, productionAreaScope |
| I4-BE-01 | incomplete, incompleta, confirm, prepared, quantity, requestedQuantity, transfer |
| I4-BE-02 | depart, salida, dispatch, transaction, reservation, stock, CONSUMED, physicalQuantity |
| I4-FE-01 | queue, cola, dispatch, transfer, traspaso, verified, complete, handoff |
| I5-BE-01 | tokenHash, sha256, expires, revoked, NotFoundException, publicTracking |
| I5-BE-02 | idempotency, dedupe, retry, RETRY, attempt, 503, finishFailure |
| I5-FE-01 | tracking, seguimiento, public, eta, range, pendingPriorStops, estimated |
| I6-BE-01 | sale, venta, delivery, entrega, transaction, correlativ, createInTransaction |
| I6-BE-02 | payment.received, afterCommit, outbox, confirm, balance, saldo, transaction |
| I6-FE-01 | payment, cobro, apply, aplicar, amount, automaticAllocations, canSavePayment |

## Verificación de esta extracción

Se contrastan los bloques de cada ficha y del consolidado con el manifiesto y con las líneas del archivo original, y este último con `git show HEAD:<archivo>`. También se verifican los commits, los límites de tamaño, los enlaces locales, la numeración y la ausencia de cambios externos. No corresponde compilar las aplicaciones ni ejecutar aceptación con persistencia para una extracción documental. Los resultados medidos quedan en `verificacion.json` y en el informe.
