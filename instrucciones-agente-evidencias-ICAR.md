# Instrucciones para el agente: evidencias de pruebas del Trabajo Dirigido ICAR

## Contexto

Trabajas en el repositorio del sistema comercial de ICAR (Industrias Cárnicas Arancibia): backend en NestJS con PostgreSQL y frontend en Angular. El autor del sistema, Ariel Álvarez Cáceres, necesita evidencia real de las pruebas para su Trabajo Dirigido. El documento tiene seis iteraciones, y cada una incluye dos apartados que debes alimentar:

- **3.x.5.4 Resultados de ejecución:** una tabla con nivel, suite, fecha, commit, resultado y evidencia.
- **3.x.5.5 Evidencias de ejecución y cobertura:** las salidas reales de cada ejecución y el informe de cobertura.

Además, en **3.x.5.2 Casos de prueba**, cada caso (CP-01 a CP-137) necesita su resultado obtenido y su estado.

Tu trabajo es **ejecutar, medir y documentar lo que el sistema realmente hace**. No escribes la tesis: produces archivos de evidencia que el autor pegará en ella.

## Reglas obligatorias

1. **Nunca ejecutes pruebas contra la base de datos de producción de ICAR.** Antes de cada ejecución, revisa las variables de conexión (por ejemplo `DATABASE_URL`, `DB_HOST`). Si apuntan a un servidor que no es local, ni de prueba, ni un contenedor descartable, detente y pregunta.
2. **No inventes resultados.** Cada número que escribas debe salir de una salida real que guardaste. Si algo no se pudo ejecutar, escribe «No ejecutada» y la razón.
3. **No modifiques pruebas ni código para que pasen.** Si una prueba falla, registra el fallo tal como salió y repórtalo en el informe final. No borres, saltes ni relajes aserciones.
4. **No envíes mensajes reales de WhatsApp.** El trabajador de mensajería debe quedar desactivado. La prueba con el proveedor (LimiteFlix API) solo se hace si el autor la autoriza explícitamente; por defecto, márcala como «No realizada».
5. **Oculta secretos** en todo archivo que generes: contraseñas, tokens, claves de API, cadenas de conexión, teléfonos, CI o NIT reales. Reemplázalos por `[OCULTO]`.
6. **No instales dependencias ni cambies `package.json` sin preguntar.** Si falta el proveedor de cobertura, indícalo en el informe y pregunta.
7. **No hagas commit ni push.** Deja todo en la carpeta de evidencias para que el autor lo revise.
8. **Cada evidencia debe corresponder a un commit.** Antes de ejecutar, registra `git rev-parse --short HEAD` y `git status --porcelain`. Si hay cambios sin commit, anótalo en `entorno.txt` y avisa en el informe.

## Paso 0: reconocimiento (antes de ejecutar nada)

1. Lee `package.json` de la raíz, `backend/` y `frontend/`. Identifica:
   - el ejecutor de pruebas unitarias (Vitest, Jest, Karma u otro) y sus scripts;
   - el script del ejecutor aislado de aceptación, `test:acceptance:isolated`, y las opciones que acepta (revisa su código).
2. Según el documento, existen al menos estas opciones del ejecutor aislado: `admin-recovery`, `orders`, `production`, `production-plant`, `production-scope` y `stock-requests`. Confírmalas en el código y anota si hay más (por ejemplo, una para el flujo unificado).
3. Localiza los scripts de aceptación por iteración. Según el documento, están en `backend/scripts/`: `recover-admin.acceptance.mjs`, `recover-admin.test.mjs`, `iteration-two.acceptance.mjs`, `iteration-three.acceptance.mjs`, `iteration-four.acceptance.mjs`, `iteration-five.acceptance.mjs`, `iteration-six.acceptance.mjs` y `order-workflow.acceptance.mjs`.
4. Localiza los logs anteriores en `output/acceptance/icar-acceptance-*/` y los archivos `pruebas-aceptacion-*.md`.
5. Lista las carpetas de `backend/src/modulos/` y asigna cada módulo a su iteración (tabla de abajo). Anota la asignación en `evidencias-td/README.md` para que el autor la confirme.
6. Escribe en `evidencias-td/README.md` lo que encontraste **antes** de ejecutar: herramientas, scripts, opciones, logs previos y asignación de módulos. Si algo de este documento no coincide con el repositorio, manda el repositorio y anota la diferencia.

### Módulos y casos por iteración

| Iteración | Historias | Casos | Módulos esperados (confirmar nombres reales) |
|---|---|---|---|
| I1 Seguridad, usuarios y clientes | HU-01 a HU-07 | CP-01 a CP-12 | autenticación, usuarios, control de acceso, clientes, domicilios, zonas, auditoría |
| I2 Catálogo, inventario y pedidos | HU-08 a HU-16 | CP-13 a CP-32 | productos o catálogo, precios, inventario, pedidos, solicitudes de stock |
| I3 Consolidación y producción | HU-17 a HU-23 | CP-33 a CP-54 | producción (`backend/src/modulos/produccion/`), consolidación |
| I4 Preparación, despacho y entrega | HU-24 a HU-31 | CP-55 a CP-80 | preparación, despacho, distribución, rutas |
| I5 Seguimiento y notificaciones | HU-32 a HU-40 | CP-81 a CP-106 | `backend/src/modulos/seguimiento-mensajeria/` |
| I6 Ventas y cobranzas | HU-41 a HU-50 | CP-107 a CP-137 | `backend/src/modulos/ventas-cobranzas/` |

## Paso 1: estructura de salida

Crea esta carpeta en la raíz del repositorio (no dentro de `src/`):

```
evidencias-td/
  README.md                 # reconocimiento, asignación de módulos, cómo se ejecutó
  INFORME.md                # resultado final para el autor (Paso 6)
  I1/ … I6/
    E01-<suite>/
      comando.txt           # comando exacto ejecutado
      entorno.txt           # commit, git status, fecha y hora, Node, SO, base de datos usada (sin secretos)
      salida.log            # salida completa, sin editar salvo secretos ocultos
      resumen.md            # totales: aprobadas, fallidas, omitidas, duración
      captura.txt           # las líneas a mostrar en la figura (ver Paso 4)
      captura.png           # opcional, generada desde captura.txt
    cobertura/
      comando.txt, entorno.txt, coverage-summary.json, resumen.md, captura.txt
    casos-5.2.csv           # resultado de cada CP (Paso 3)
    tabla-5.4.md            # filas listas para pegar (Paso 5)
    evidencias-5.5.md       # leyendas, fuentes y frases de lectura (Paso 5)
    manual-pendiente.md     # casos sin prueba automatizada, con pasos para ejecutarlos a mano
  transversal/
    flujo-unificado/        # WF-01 a WF-22, cubre I2 a I5; se informa una sola vez
    regresion-backend/      # regresión completa del backend
```

Numera las evidencias de cada iteración como en la tesis: `I1-E01`, `I1-E02`, etc. Si una evidencia no se puede generar, crea su carpeta solo con un `resumen.md` que diga «No ejecutada» y por qué.

## Paso 2: ejecutar las suites

Por cada suite:

1. Guarda en `entorno.txt` la salida de `git rev-parse --short HEAD`, `git log -1 --format="%h %cd"`, `git status --porcelain`, `node -v` y la fecha y hora local (America/La_Paz).
2. Ejecuta el comando y guarda la salida completa con `tee`, por ejemplo:
   ```bash
   npm --prefix backend run test:acceptance:isolated -- orders 2>&1 | tee evidencias-td/I2/E01-orders/salida.log
   ```
3. Revisa el log y oculta secretos (regla 5).
4. Escribe `resumen.md`: suite, archivo de prueba, comando, commit, fecha, totales (aprobadas, fallidas, omitidas), duración y la lista de fallos con su mensaje, si los hay.

### Suites por iteración

Usa los nombres reales que encontraste en el Paso 0. Entre paréntesis está el resultado anterior que el documento registra del 2 de noviembre de 2026: compáralo con el nuevo y anota cualquier diferencia.

**I1**
- E01 `admin-recovery` (recuperación controlada del administrador; antes: 9 comprobaciones aprobadas). No lo confundas con el comando operativo de recuperación: ejecuta solo la suite.
- E02 Domicilios del cliente, DOM-01 a DOM-08 (antes: 3 pruebas específicas aprobadas). Busca dónde están automatizadas; si no lo están, pásalas a `manual-pendiente.md`.
- E03 Suite I1: seguridad, clientes y zonas (CP-01 a CP-12). No está en el ejecutor aislado: ejecútala sobre una base descartable o un contenedor de PostgreSQL de prueba.
- E04 Pruebas unitarias de autenticación, usuarios, control de acceso y clientes, incluido `recover-admin.test.mjs`.
- E05 Cobertura (Paso 4).

**I2**
- E01 `orders` (`iteration-two.acceptance.mjs`; incluye concurrencia y reversión; antes: 47 aprobadas).
- E02 Pruebas unitarias de precios, disponibilidad, estados y fechas.
- E03 Cobertura.
- El flujo unificado (WF-01 a WF-22, `order-workflow.acceptance.mjs`; antes: 22 aprobadas) va en `transversal/flujo-unificado/`, no aquí.

**I3**
- E01 `production` (`iteration-three.acceptance.mjs`; antes: 27 aprobadas).
- E02 `production-plant` (Producción y Almacén; antes: 12 aprobadas).
- E03 `production-scope` (alcance por áreas; antes: PASS, sin recuento).
- E04 `stock-requests` (antes: 6 aprobadas).
- E05 Cobertura.
- Ejecuta también `production-architecture.spec.ts` y las pruebas de composición (antes: 19 aprobadas) y guárdalas como `E06-arquitectura`; en la tabla aparecen como nivel «Unitarias».

**I4**
- E01 `iteration-four.acceptance.mjs` (46 reglas documentadas; no está en el ejecutor aislado, así que usa un entorno descartable).
- E02 Regresión del backend (antes: 166 pruebas en 38 archivos). Guárdala en `transversal/regresion-backend/` y en I4 deja solo una referencia.
- E03 Cobertura.

**I5**
- E01 `iteration-five.acceptance.mjs`, con el trabajador de mensajería desactivado.
- E02 Pruebas unitarias del adaptador, la cola y la configuración de `seguimiento-mensajeria`.
- E03 Envío y recepción real por WhatsApp: **no la ejecutes**; deja «No realizada: requiere autorización del autor».
- E04 Cobertura.

**I6**
- E01 `iteration-six.acceptance.mjs` (entorno descartable).
- E02 Pruebas unitarias de `ventas-cobranzas`: cantidades, aplicaciones, saldos y contramovimientos.
- E03 Cobertura.

**Transversal**
- Flujo unificado WF-01 a WF-22.
- Regresión completa del backend.
- Pruebas del frontend, si existen.

## Paso 3: resultado de cada caso de prueba (3.x.5.2)

En el apéndice están los 137 casos de la tesis. Para cada uno:

1. Busca qué prueba automatizada lo cubre. Busca por el identificador (`CP-xx`), por la historia o el requisito (`HU-xx`, `RF-xx`), por las familias de las matrices (USU, ZR, CFG, DOM, PRICE-MATRIX, WF y otras) y, por último, por el comportamiento descrito.
2. Escribe una fila por caso en `casos-5.2.csv`:
   ```
   caso,prueba_automatizada,archivo,suite_evidencia,resultado_obtenido,estado,observacion
   CP-13,"nombre de la prueba",backend/scripts/iteration-two.acceptance.mjs,I2-E01,"lo que mostró la salida",Aprobado,
   ```
   - `estado`: Aprobado, Fallido, Bloqueado o Diseñado (este último si no hay prueba automatizada y no se ejecutó a mano).
   - `resultado_obtenido`: lo que muestra la salida, en una frase. No copies el resultado esperado.
   - Si la relación entre el caso y la prueba es una inferencia tuya, escribe «correspondencia inferida» en `observacion`.
3. Los casos sin prueba automatizada van a `manual-pendiente.md` como lista de verificación, con estos pasos: rol con el que se entra, datos de prueba, acción, resultado esperado y un espacio para el resultado obtenido. Así el autor puede ejecutarlos a mano.

## Paso 4: capturas y cobertura

### Capturas de ejecución

La tesis necesita una imagen legible por suite. Para cada suite, escribe en `captura.txt`:

1. una primera línea con el commit y la fecha;
2. el comando ejecutado;
3. las últimas líneas de la salida, donde están los totales (entre 15 y 30 líneas como máximo).

Copia esas líneas tal cual del log, sin editarlas salvo los secretos. Si tienes Python con Pillow, genera `captura.png` desde `captura.txt` (fondo oscuro, fuente monoespaciada, unos 1200 px de ancho). Si no, deja solo el `.txt`: el autor tomará la captura de su terminal.

### Cobertura

1. Detecta la herramienta:
   - Vitest: `npx vitest run --coverage` (necesita `@vitest/coverage-v8` o `@vitest/coverage-istanbul`);
   - Jest: `npx jest --coverage`;
   - Angular: `ng test --no-watch --code-coverage`.
2. Genera, si es posible, el reporte `json-summary` y el `html`.
3. En el `resumen.md` de cobertura de cada iteración, pon una tabla solo con los módulos de esa iteración:

   | Módulo | Líneas | Ramas | Funciones |
   |---|---|---|---|
   | … | …% | …% | …% |

4. Si la cobertura no se puede medir (falta el proveedor, no hay configuración o falla), escribe «No medida» y la razón. **No estimes porcentajes.** El número de pruebas aprobadas no es cobertura.

## Paso 5: textos listos para la tesis

### `tabla-5.4.md`

Una fila por evidencia, con estas columnas exactas:

```
| Nivel | Suite o archivo | Fecha | Commit | Resultado registrado | Evidencia |
|---|---|---|---|---|---|
| Aceptación | orders (iteration-two.acceptance.mjs) | 22 nov. 2026 | a1b2c3d | 47 comprobaciones aprobadas, 0 fallidas | I2-E01 |
```

Los valores de esa fila son solo un ejemplo de formato. Usa los reales. Si el resultado difiere del anterior, agrega una fila o una nota con ambas fechas. Las suites no se suman entre sí.

### `evidencias-5.5.md`

Para cada evidencia:

```
**Figura [n]. Salida de la suite <nombre>.**
[Insertar captura.png de I2/E01-orders]
*Fuente: <ruta del log>, commit <hash>, <fecha>.*

<Una o dos frases: qué se ejecutó, totales reales, qué casos cubre (CP-xx a CP-yy) y dónde está el log completo (Anexo [X]).>
```

Empieza el archivo con un párrafo de entrada de una o dos frases. Para la cobertura, usa la tabla del Paso 4 o la frase «No se midió la cobertura de código en esta iteración».

Escribe en español, en tercera persona impersonal («se ejecutó», «se registraron»), sin mencionar al agente ni a la «guía».

## Paso 6: informe final (`evidencias-td/INFORME.md`)

Incluye:

1. Una tabla resumen por iteración: suites ejecutadas, aprobadas, fallidas, no ejecutadas y cobertura.
2. Todas las pruebas fallidas, con su mensaje y el caso CP afectado. No las corrijas; solo infórmalas.
3. Diferencias con los resultados del 2 de noviembre de 2026.
4. Los casos que quedaron en `manual-pendiente.md`, con su total por iteración.
5. Todo lo que no coincidió entre este documento y el repositorio (nombres de suites, rutas, módulos).
6. Las preguntas para el autor (por ejemplo, si autoriza la prueba real de WhatsApp o la instalación del proveedor de cobertura).

## Tarea opcional: fragmentos de código para 3.x.4

Solo si el autor lo pide. Para cada espacio, guarda en `evidencias-td/fragmentos/<ID>.md`:

- la ruta del archivo;
- el rango de líneas;
- el commit;
- el código copiado tal cual, de 15 a 35 líneas, sin imports innecesarios y con los secretos ocultos.

No reescribas ni «limpies» la lógica; si recortas, marca los cortes con `// ...`.

| ID | Qué buscar |
|---|---|
| I1-BE-01 | Guard o decorador de permisos por endpoint y la comprobación de que el cliente solo accede a sus propios datos |
| I1-BE-02 | Baja lógica de un domicilio y asignación del domicilio predeterminado sustituto |
| I1-FE-01 | Guard de rutas o directiva de Angular que oculta opciones del menú según los permisos |
| I2-BE-01 | Confirmación del pedido en una transacción: reserva total, cobertura sin duplicar, reversión |
| I2-BE-02 | Devolución con motivo y reenvío de una solicitud de abastecimiento |
| I2-FE-01 | Carrito que conserva el mismo borrador al volver al catálogo |
| I3-BE-01 | Cálculo del requerimiento neto y emisión inmutable de la orden de producción |
| I3-BE-02 | Entrega de Producción y aceptación de Almacén (la existencia aumenta solo al aceptar) |
| I3-FE-01 | Lista de órdenes filtrada por el área del usuario, con producido y recibido |
| I4-BE-01 | Validación que bloquea una preparación incompleta |
| I4-BE-02 | Salida de la ruta: descuento de existencia y consumo de reserva en una transacción |
| I4-FE-01 | Colas Preparar y Despachar y la acción de traspaso |
| I5-BE-01 | Validación del enlace público: token por hash, vigencia, revocación, respuesta uniforme |
| I5-BE-02 | Cola de notificaciones: clave de idempotencia y reintentos |
| I5-FE-01 | Página pública de seguimiento (estado, paradas previas, rango de llegada) |
| I6-BE-01 | Emisión automática de la venta desde la entrega, en una operación atómica |
| I6-BE-02 | Confirmación del cobro y publicación de `payment.received` después del commit |
| I6-FE-01 | Componente de Caja que distribuye un pago entre las notas con saldo |

## Apéndice: casos de prueba de la tesis (CP-01 a CP-137)

Así están redactados en el documento. Úsalos en el Paso 3; no los modifiques.

### Iteración 1

| Caso | Escenario y acción | Resultado esperado |
|---|---|---|
| CP-01 | Ingreso interno válido — Acción: Cuenta interna activa y credenciales correctas. | Permite acceso y entrega una sesión válida. |
| CP-02 | Credenciales inválidas — Acción: Contraseña incorrecta. | Rechaza el ingreso sin revelar qué dato es incorrecto. |
| CP-03 | Cuenta inactiva — Acción: Credenciales correctas con estado inactivo. | Rechaza el ingreso y registra el resultado. |
| CP-04 | Ingreso de cliente — Acción: Cuenta activa vinculada con un cliente. | Identifica el cliente y habilita únicamente su alcance. |
| CP-05 | Aislamiento de datos — Acción: Cliente solicita el recurso de otro cliente. | Responde acceso denegado o recurso no disponible. |
| CP-06 | Permiso insuficiente — Acción: Usuario autenticado sin el permiso requerido. | La API responde 403 y no ejecuta la operación. |
| CP-07 | Gestión institucional — Acción: Ventas consulta clientes autorizados. | Permite consultar y mantener clientes según rol. |
| CP-08 | Alta de cliente — Acción: Datos obligatorios válidos. | Registra cliente y genera evento de auditoría. |
| CP-09 | Duplicidad — Acción: Correo o identificación única repetida. | Rechaza el registro con mensaje comprensible. |
| CP-10 | Coordenadas inválidas — Acción: Latitud o longitud fuera de rango. | Rechaza el domicilio y conserva los datos anteriores. |
| CP-11 | Zona y día — Acción: Zona activa con uno o más días válidos. | Guarda la programación y la muestra en consulta. |
| CP-12 | Auditoría — Acción: Creación o modificación exitosa. | Registra usuario, acción, entidad, fecha y resultado sin secretos. |

### Iteración 2

| Caso | Escenario y acción | Resultado esperado |
|---|---|---|
| CP-13 | Catálogo activo — Acción: Consultar como cliente con tipo definido. | Muestra solo productos/presentaciones activos y su precio aplicable. |
| CP-14 | Producto inactivo — Acción: Desactivar una presentación y consultar catálogo. | La presentación deja de mostrarse sin eliminar su información histórica. |
| CP-15 | Precio por condición — Acción: Consultar la misma presentación con clientes minorista, distribuidor y mayorista. | Cada cliente recibe el precio vigente que corresponde a su tipo o lista. |
| CP-16 | Vigencia superpuesta — Acción: Registrar un precio que se superpone para la misma condición. | El sistema rechaza el registro y señala el conflicto. |
| CP-17 | Pedido propio — Acción: Cliente crea, guarda y consulta un Borrador. | El pedido queda asociado con el cliente autenticado y conserva el detalle. |
| CP-18 | Acceso a pedido ajeno — Acción: Cliente solicita el identificador de otro cliente por la API. | La API deniega o no expone el recurso y registra el resultado de seguridad. |
| CP-19 | Gestión comercial — Acción: Atención al Cliente registra un pedido para un cliente autorizado. | El pedido se crea con el cliente seleccionado y el usuario responsable. |
| CP-20 | Anticipación de 24 horas — Acción: Distribuidor solicita una fecha que no cumple el plazo. | El sistema impide el envío o la confirmación y presenta la regla incumplida. |
| CP-21 | Zona y día — Acción: Seleccionar una fecha incompatible con el domicilio. | El sistema rechaza la fecha y comunica el día habilitado. |
| CP-22 | Borrador a Recibido — Acción: Enviar un Borrador válido. | Cambia a Recibido y agrega historial con usuario y fecha. |
| CP-23 | Devolución — Acción: Devolver un pedido Recibido con observación. | Regresa a Borrador y conserva ambos eventos en el historial. |
| CP-24 | Inmutabilidad confirmada — Acción: Intentar modificar un pedido Confirmado. | El sistema rechaza el cambio funcional y mantiene la versión preservada. |
| CP-25 | Reserva completa — Acción: Confirmar un pedido con disponibilidad suficiente. | Reserva toda la cantidad; con cobertura física suficiente no queda cantidad pendiente de cobertura; registra estado e historial. |
| CP-26 | Demanda superior al físico — Acción: Confirmar una cantidad superior a la disponible. | Reserva toda la cantidad confirmada; el disponible puede ser negativo y la cobertura física insuficiente se identifica sin duplicarla. |
| CP-27 | Confirmación concurrente — Acción: Confirmar en paralelo dos pedidos que compiten por el mismo saldo. | Registra íntegramente las reservas de los pedidos confirmados y evita asignar dos veces la misma cobertura física; conserva consistencia ante conflictos. |
| CP-28 | Reversión transaccional — Acción: Provocar un error después de iniciar las reservas. | No quedan reservas, historial ni estado parcialmente actualizados. |
| CP-29 | Movimiento válido — Acción: Registrar ingreso y ajuste autorizado. | Actualiza el físico y conserva saldos, motivo, usuario y fecha. |
| CP-30 | Movimiento inválido — Acción: Registrar ajuste que dejaría existencia física negativa. | El sistema rechaza el movimiento y conserva el saldo anterior. |
| CP-31 | Cálculo de disponible — Acción: Comparar físico, reservado y disponible tras confirmar. | Disponible equivale a físico menos reservado en consulta y base de datos. |
| CP-32 | Historial cronológico — Acción: Recorrer Borrador, Recibido, Borrador, Recibido y Confirmado. | Todos los eventos aparecen en orden, sin sobrescritura y con su responsable. |

### Iteración 3

| Caso | Escenario y acción | Resultado esperado |
|---|---|---|
| CP-33 | Solo Confirmados — Acción: Generar con pedidos en Borrador, Recibido y Confirmado. | Incluye únicamente los detalles Confirmados elegibles. |
| CP-34 | Agrupación por fecha — Acción: Confirmar pedidos para dos fechas distintas. | Cada consolidación contiene solo la fecha seleccionada. |
| CP-35 | Agrupación por línea — Acción: Usar productos de Panadería y de Embutidos y fiambres. | Los totales se separan por la línea de cada producto. |
| CP-36 | Agrupación por producto — Acción: Varios pedidos contienen el mismo producto. | Obtiene una fila y suma correctamente sus aportes. |
| CP-37 | Conversión a unidad base — Acción: Usar presentaciones con factores distintos. | Convierte, redondea y conserva cantidad y factor aplicados. |
| CP-38 | Factor ausente — Acción: Producto sin factor válido. | Informa el error y no permite emitir el requerimiento. |
| CP-39 | Trazabilidad de origen — Acción: Abrir las fuentes de una fila consolidada. | La suma de aportes coincide con el total y muestra todos los pedidos. |
| CP-40 | Recálculo idempotente — Acción: Recalcular dos veces sin cambiar las fuentes. | Los totales y la cantidad de relaciones permanecen iguales. |
| CP-41 | Fuente ya asignada — Acción: Generar otra consolidación con un detalle vigente. | La fuente no se duplica y se informa el conflicto. |
| CP-42 | Emisión — Acción: Emitir un Borrador válido. | Fija versión, fuentes, usuario y fecha y cambia a Emitida. |
| CP-43 | Inmutabilidad — Acción: Intentar recalcular una versión Emitida. | La operación se rechaza y la versión permanece intacta. |
| CP-44 | Complementaria — Acción: Confirmar un pedido después de emitir. | Genera otro Borrador solo con fuentes posteriores no asignadas. |
| CP-45 | Consulta por área — Acción: Usuario de Producción consulta una de sus áreas asignadas e intenta consultar otra no asignada. | Visualiza únicamente los requerimientos, detalles y avances de sus áreas autorizadas. |
| CP-46 | Acceso no autorizado — Acción: Usuario sin permiso registra un avance. | La API responde 403 y no persiste cambios. |
| CP-47 | Avance parcial — Acción: Registrar una cantidad menor que la solicitada. | Acumula el avance, cambia a En proceso y muestra diferencia negativa. |
| CP-48 | Avance completo — Acción: Completar exactamente la cantidad solicitada. | La diferencia es cero y el pendiente queda en cero. |
| CP-49 | Excedente — Acción: Registrar acumulado mayor que lo solicitado. | Muestra diferencia positiva sin ocultar el excedente. |
| CP-50 | Cierre con diferencia — Acción: Intentar cerrar con faltante y sin observación. | Exige observación; con ella, cierra y conserva el resultado. |
| CP-51 | Concurrencia — Acción: Generar simultáneamente con las mismas fuentes. | Solo una operación asigna cada detalle; la otra informa conflicto. |
| CP-52 | Reversión — Acción: Provocar error durante emisión o avance. | No quedan fuentes, totales, estados ni avances parciales. |
| CP-53 | Historial — Acción: Generar, recalcular, emitir, avanzar y cerrar. | Todos los eventos aparecen en orden con usuario y fecha. |
| CP-54 | Producción y disponibilidad para preparación — Acción: Consultar una orden y registrar la aceptación en Almacén de una entrega de Producción. | Conserva solicitado, producido, recibido y trazabilidad; incrementa el físico únicamente con la aceptación de Almacén, sin ejecutar el despacho. |

### Iteración 4

| Caso | Escenario y acción | Resultado esperado |
|---|---|---|
| CP-55 | Elegibilidad — Acción: Consultar pedidos con distintos estados. | Solo aparecen los Confirmados y no asignados a preparación activa. |
| CP-56 | Preparación única — Acción: Crear dos preparaciones para el mismo pedido. | La segunda operación responde conflicto y no duplica datos. |
| CP-57 | Cantidades visibles — Acción: Abrir una preparación válida. | Muestra solicitado, reservado, disponible, preparado y pendiente por detalle. |
| CP-58 | Avance parcial — Acción: Registrar una cantidad menor que la solicitada. | Guarda avance y calcula una diferencia negativa. |
| CP-59 | Cantidad inválida — Acción: Registrar valor negativo o superior a lo solicitado. | Rechaza la operación sin modificar la preparación. |
| CP-60 | Preparación incompleta — Acción: Intentar confirmar un detalle incompleto, con y sin observación. | Rechaza la confirmación y el traspaso a Distribución en ambos casos; conserva el avance para completar la preparación. |
| CP-61 | Confirmación — Acción: Completar todos los detalles válidos. | Confirma la preparación completa y registra responsable, fecha e historial; la etapa pública Preparado se actualiza al efectuar el traspaso a Distribución. |
| CP-62 | Vehículo inactivo — Acción: Asignar un vehículo deshabilitado. | Rechaza la asignación. |
| CP-63 | Pedido no preparado — Acción: Agregar a ruta un pedido sin preparación confirmada. | Rechaza la operación. |
| CP-64 | Asignación duplicada — Acción: Agregar una preparación a dos rutas activas. | Solo una ruta conserva la asignación. |
| CP-65 | Coordenadas ausentes — Acción: Planificar con un domicilio sin coordenadas. | Identifica el pedido e impide planificar hasta corregirlo o excluirlo. |
| CP-66 | Mapa — Acción: Abrir una ruta con coordenadas válidas. | Muestra todos los puntos sin alterar datos guardados. |
| CP-67 | Secuencia duplicada — Acción: Asignar la misma posición a dos entregas. | Rechaza la secuencia y señala el conflicto. |
| CP-68 | Secuencia incompleta — Acción: Omitir una posición intermedia. | No permite cambiar la ruta a Planificada. |
| CP-69 | Recursos ocupados — Acción: Asignar vehículo o responsable a rutas incompatibles. | Informa el conflicto y no confirma la asignación. |
| CP-70 | Salida válida — Acción: Despachar una ruta Planificada. | Consume reservas, actualiza existencias, crea movimientos y cambia estados. |
| CP-71 | Reversión de salida — Acción: Provocar un error durante los movimientos. | No quedan saldos, movimientos ni estados parciales. |
| CP-72 | Acceso de reparto — Acción: Consultar rutas con un usuario no asignado. | La API responde 403 y no expone la ruta. |
| CP-73 | Entrega completa — Acción: Registrar todos los productos como entregados. | Guarda resultado, cantidades, fecha y responsable. |
| CP-74 | Entrega parcial — Acción: Registrar una cantidad menor y devolución. | Exige observación y conserva entregado y devuelto por detalle. |
| CP-75 | No entregada — Acción: Registrar visita sin entrega. | Exige observación y deja las cantidades como devolución pendiente de liquidación. |
| CP-76 | Finalización incompleta — Acción: Finalizar con una visita sin resultado. | Rechaza la operación e identifica la visita pendiente. |
| CP-77 | Devolución — Acción: Liquidar con cantidades aceptadas por Almacén. | Genera movimientos de entrada vinculados sin borrar la salida. |
| CP-78 | Liquidación operativa — Acción: Liquidar una ruta Finalizada. | Registra totales, observación, usuario y estado Liquidada sin pagos. |
| CP-79 | Concurrencia — Acción: Despachar simultáneamente la misma ruta. | Solo una operación se confirma; la otra informa conflicto. |
| CP-80 | Historial — Acción: Completar preparación, ruta, visitas y liquidación. | Todos los eventos se consultan en orden con usuario y fecha. |

### Iteración 5

| Caso | Escenario y acción | Resultado esperado |
|---|---|---|
| CP-81 | Generación — Acción: Generar enlace para un pedido válido. | Devuelve un token una sola vez y guarda únicamente su hash. |
| CP-82 | Unicidad — Acción: Renovar un pedido con enlace activo. | Revoca el anterior y mantiene un solo enlace Activo. |
| CP-83 | Token inválido — Acción: Consultar un valor inexistente o mal formado. | Responde de forma genérica sin revelar el pedido. |
| CP-84 | Expiración — Acción: Consultar un enlace vencido. | No entrega datos y muestra el mismo mensaje genérico. |
| CP-85 | Revocación — Acción: Revocar y volver a consultar el enlace. | El acceso deja de estar disponible y la acción queda auditada. |
| CP-86 | Datos mínimos — Acción: Abrir un enlace activo. | No muestra precios, saldo, dirección completa, otros clientes ni ubicación del vehículo. |
| CP-87 | Propiedad — Acción: Abrir desde Mis compras un pedido ajeno. | La API responde 403 y no expone el enlace. |
| CP-88 | Estado público — Acción: Actualizar estados internos del pedido y preparación. | Proyecta el estado público definido y conserva historial. |
| CP-89 | Ruta sin salida — Acción: Consultar un pedido asignado a una ruta no iniciada. | Muestra el estado sin rango de llegada. |
| CP-90 | Estimación inicial — Acción: Registrar salida con posición, promedio y tolerancia conocidos. | Calcula el intervalo esperado con la fórmula inicial. |
| CP-91 | Paradas — Acción: Completar una visita anterior. | Disminuye las paradas pendientes y no revela sus datos. |
| CP-92 | Reestimación — Acción: Registrar sucesivamente resultados de visita. | Recalcula desde el último evento y el promedio vigente. |
| CP-93 | Estado final — Acción: Registrar entrega completa o no completada. | Publica el estado final y deja de mostrar un rango activo. |
| CP-94 | Configuración — Acción: Registrar valores no positivos o una vigencia superpuesta. | Rechaza la configuración sin modificar la vigente. |
| CP-95 | Plantilla — Acción: Usar una plantilla inactiva o variable no autorizada. | No crea el envío e informa la validación. |
| CP-96 | Evento — Acción: Alcanzar el umbral de próxima entrega. | Genera una notificación con la plantilla correcta. |
| CP-97 | Idempotencia — Acción: Procesar dos veces el mismo evento. | Se conserva una sola notificación lógica. |
| CP-98 | Cola — Acción: Confirmar la operación que origina el mensaje. | La operación finaliza y el envío se procesa fuera de su transacción. |
| CP-99 | Envío correcto — Acción: Simular respuesta aceptada por el proveedor. | Guarda identificador, intento, fecha y estado Enviada. |
| CP-100 | Fallo recuperable — Acción: Simular tiempo de espera o error temporal. | Registra el intento y programa un reintento limitado. |
| CP-101 | Fallo definitivo — Acción: Simular número inválido o rechazo definitivo. | Marca Fallida y no reintenta fuera de la política. |
| CP-102 | Webhook — Acción: Recibir confirmación válida de entrega. | Actualiza a Entregada al destinatario y conserva el callback. |
| CP-103 | Webhook duplicado — Acción: Repetir el mismo identificador externo. | No duplica historial ni altera nuevamente el estado. |
| CP-104 | Reenvío manual — Acción: Reenviar con un usuario autorizado y otro sin permiso. | Crea un nuevo envío para el primero y rechaza al segundo. |
| CP-105 | Límite público — Acción: Superar las consultas permitidas. | Responde 429 sin revelar información y se recupera al finalizar la ventana. |
| CP-106 | Límite comercial — Acción: Intentar emitir Pago recibido desde la quinta iteración. | No genera notificación; el contrato permanece reservado para la sexta iteración. |

### Iteración 6

| Caso | Escenario y acción | Resultado esperado |
|---|---|---|
| CP-107 | Venta asociada a entrega — Acción: Registrar una entrega completa y otra parcial en datos de prueba y consultar sus ventas. | Cada entrega genera automáticamente una venta con las cantidades efectivamente entregadas y su referencia de origen. |
| CP-108 | Entrega inválida — Acción: Intentar vender una entrega no confirmada o no realizada. | Rechaza la operación sin crear registros. |
| CP-109 | Duplicidad — Acción: Emitir dos veces desde la misma entrega. | La segunda solicitud responde 409 y conserva una venta vigente. |
| CP-110 | Entrega parcial — Acción: Registrar una entrega parcial y consultar la venta generada automáticamente. | El detalle y total usan únicamente cantidades entregadas. |
| CP-111 | Precio histórico — Acción: Modificar el catálogo después de emitir. | La venta conserva el precio y descuento originales. |
| CP-112 | Vencimiento — Acción: Emitir para contado y para crédito conocido. | Calcula las fechas esperadas según la condición copiada. |
| CP-113 | Numeración — Acción: Emitir comprobantes simultáneos. | Asigna serie y números únicos, consecutivos y sin duplicidad. |
| CP-114 | Documento interno — Acción: Descargar el comprobante. | Muestra origen, detalle, total y leyenda de uso interno. |
| CP-115 | Pago inválido — Acción: Registrar importe cero o negativo. | Rechaza el pago sin aplicaciones ni movimientos. |
| CP-116 | Referencia — Acción: Usar transferencia sin referencia y efectivo sin referencia. | Rechaza la primera y admite la segunda según configuración. |
| CP-117 | Aplicación múltiple — Acción: Distribuir un pago entre dos ventas del mismo cliente. | La suma aplicada coincide con el pago y se conserva el detalle. |
| CP-118 | Clientes distintos — Acción: Aplicar el pago a una venta de otro cliente. | Rechaza la aplicación sin modificar saldos. |
| CP-119 | Sobreaplicación — Acción: Aplicar más que el pago o el saldo. | Rechaza la confirmación y no crea créditos. |
| CP-120 | Pago parcial — Acción: Confirmar Bs 300 sobre una venta de Bs 540. | Saldo Bs 240 y estado Pago parcial. |
| CP-121 | Pago total — Acción: Confirmar el saldo restante. | Saldo cero, estado Pagada y cuenta actualizada. |
| CP-122 | Atomicidad — Acción: Provocar un fallo durante la confirmación. | Revierte pago, aplicaciones, movimientos y saldos. |
| CP-123 | Concurrencia — Acción: Confirmar dos pagos sobre el mismo saldo simultáneamente. | Uno se confirma y el otro se rechaza o recalcula sin saldo negativo. |
| CP-124 | Estado de cuenta — Acción: Consultar la secuencia de venta y pagos. | Débitos, créditos y saldo resultante coinciden cronológicamente. |
| CP-125 | Propiedad — Acción: Un cliente consulta una cuenta ajena. | Responde 403 sin exponer documentos ni saldos. |
| CP-126 | Enlace público — Acción: Abrir el seguimiento de un pedido con venta y pago. | No muestra información financiera ni enlaces de comprobante. |
| CP-127 | Vencimiento — Acción: Consultar antes y después de la fecha de vencimiento. | Clasifica la cuenta como Vigente y luego Vencida. |
| CP-128 | Antigüedad — Acción: Evaluar fechas de corte en los límites 30, 60, 90 y 91 días. | Asigna cada saldo al rango correspondiente. |
| CP-129 | Reportes — Acción: Comparar ventas, pagos y cartera con datos de origen. | Los totales y filtros coinciden con las consultas operativas. |
| CP-130 | Exportación — Acción: Exportar los formatos PDF y Excel disponibles con filtros y revisar el documento resultante. | Conserva filas, totales, fecha de corte y permisos. |
| CP-131 | Evento — Acción: Confirmar un pago válido. | Publica una sola vez payment.received después del commit. |
| CP-132 | Notificación — Acción: Reprocesar el evento del mismo pago. | La integración de I5 no duplica la notificación lógica. |
| CP-133 | Anulación — Acción: Anular un pago autorizado con motivo. | Crea contramovimientos y restaura saldos y estados. |
| CP-134 | Autorización — Acción: Intentar anular o exportar sin permiso. | Responde 403 y registra el intento según la política. |
| CP-135 | Precisión — Acción: Aplicar importes con operaciones decimales. | No produce diferencias de coma flotante y redondea como se definió. |
| CP-136 | Auditoría — Acción: Emitir, confirmar, anular y exportar. | Conserva usuario, fecha, origen, estados y motivo cuando aplica. |
| CP-137 | Fin a fin — Acción: Entregar, vender, pagar parcialmente, completar el pago y consultar la cuenta. | Todo el recorrido queda trazable y con saldos correctos. |
