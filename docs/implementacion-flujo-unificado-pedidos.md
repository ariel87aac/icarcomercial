# Implementación del flujo unificado de pedidos y seguimiento

Fecha: 29 de octubre de 2026.

## Comportamiento implementado

La etapa operativa visible del pedido se obtiene de una única fuente compartida por Pedidos, Almacén, el Resumen y el seguimiento. Se conserva el estado comercial BORRADOR, RECIBIDO, CONFIRMADO o CANCELADO para no alterar contratos comerciales ni planes de Producción existentes.

```text
Borrador → Recibido → Aprobado
                         ↓
                 En preparación
                         ↓
              Disponible para preparar
                         ↓
                     Preparado → Asignado → En reparto → Entregado
```

Si todos los productos están cubiertos al aprobarse, se pasa directamente a Disponible para preparar. La entrega puede terminar en Entrega parcial o No entregado. La entrega directa en fábrica conserva su operación sin vehículo ni ruta. La finalización/liquidación de la ruta no sustituye el resultado individual del pedido.

## Reservas, cobertura y prioridad

Confirmar compromete toda la cantidad solicitada. El saldo global continúa siendo físico menos reservado y puede ser negativo. La vista `cobertura_pedidos` distribuye la existencia física entre reservas activas de pedidos confirmados por fecha de creación del pedido, del más antiguo al más reciente. La fecha de entrega y el orden de confirmación no determinan la prioridad. Ante fechas idénticas se utiliza el UUID del pedido y del detalle como desempate estable.

Las cantidades de preparaciones confirmadas o asignadas se consideran separadas y se conservan antes de distribuir el resto. Una preparación cancelada o reabierta libera esa separación; cancelar un pedido elegible libera la reserva. No se duplica la cobertura de una unidad entre pedidos. Las recepciones de Producción, ingresos, devoluciones y demás cambios de stock se reflejan en la misma cobertura.

Cada detalle expone `coveredQuantity`, `shortageQuantity` y `availability` (DISPONIBLE, STOCK_PARCIAL, PENDIENTE_STOCK; DESPACHADO cuando la reserva ya fue consumida). Una entrega despachada no vuelve a mostrar el faltante inicial de Producción como si todavía esperara stock. Un saldo global cero puede cubrir completamente el pedido. Los campos históricos `cantidad_reservada` y `cantidad_pendiente` del detalle conservan la instantánea original utilizada por Producción; la cobertura actual se consulta por separado y no reescribe órdenes emitidas.

## Preparación y traspaso

En preparación significa que falta cobertura en al menos un detalle. Disponible para preparar significa que todos están cubiertos. Almacén puede consultar los faltantes y verificar sus productos, pero no confirmar ni entregar una preparación incompleta.

Se mantiene la preparación interna PREPARADA para señalar la verificación terminada y proteger las unidades separadas. Hasta el traspaso, la etapa pública sigue siendo Disponible para preparar. La etapa pública Preparado se registra al entregar a Distribución. El descuento físico continúa ocurriendo en la salida de ruta o en la entrega directa en fábrica.

El Resumen distingue en preparación, disponibles para preparar y verificados pendientes de entregar a Distribución; no omite estos últimos del total.

## Persistencia transaccional e historial

Las modificaciones de pedidos, preparación, distribución, Producción e inventario usan `workflowTransaction`. Un bloqueo asesor transaccional común serializa las decisiones de un solo almacén, evitando carreras entre reservas y separación. Al finalizar la operación, las transiciones comerciales y la nueva etapa/turno quedan guardados en `actualizaciones_seguimiento` dentro de la misma transacción.

La vista `pedido_flujo_actual` deriva el estado actual desde cobertura, preparación, ruta y resultado de visita. El historial pertenece al pedido; `enlace_id` es opcional y renovar/revocar el acceso no elimina los eventos. Las transiciones repetidas son legítimas; una consulta o evento repetido sin cambios no agrega otra transición.

La migración importa los eventos comerciales, traspasos, asignaciones, despachos de ruta y resultados históricos que realmente existen. Registra una línea base del estado actual sin enviar mensajes retroactivos. No inventa horas históricas de cobertura que nunca se registraron.

El historial comercial original conserva su API. La acción Seguimiento de la columna Gestión reúne los antiguos botones Historial y Seguir. Usa `GET /api/pedidos/:id/workflow` cuando el usuario tiene `orders.history.read`; para usuarios con permisos de seguimiento conserva `GET /api/orders/:id/tracking-link`. Ambos accesos validan el alcance del pedido y muestran el mismo recorrido.

## Enlace y turno de reparto

Se crea un enlace protegido al generar el borrador, con vigencia hasta 90 días después de la fecha más tardía entre creación y entrega solicitada. El mensaje de borrador mantiene además el enlace específico para revisar y confirmar el pedido. La confirmación pública ofrece acceso al seguimiento y a la solicitud de cambios.

La página de seguimiento muestra todos los cambios registrados y consulta automáticamente cada 10 segundos mientras está abierta. Durante el reparto:

```text
Turno actual = visitas anteriores sin resultado + 1
```

En una ruta de cinco pedidos, el cuarto muestra «Tu pedido es la entrega número 4» y «Tienes 3 pedidos antes del tuyo». Al resolver las visitas anteriores avanza 4 → 3 → 2 → próxima entrega. Una entrega parcial o fallida resuelve esa visita y deja de contar como parada pendiente. Resolver visitas posteriores no cambia el turno. Al registrar el resultado propio se sustituye el turno por el resultado.

La secuencia física del reparto es independiente de la prioridad de cobertura de stock.

## WhatsApp y checks por estado

Seguimiento y mensajería → Plantillas incluye un check independiente por estado/evento. Los nuevos eventos específicos son En preparación, Disponible para preparar, Preparado, Asignado y Entrega parcial. Se mantienen Borrador, Recibido, Confirmado, Cancelado, En reparto, Entregado, No entregado y eventos complementarios.

Por defecto se habilitan Borrador, Confirmado, En reparto y Entregado. El resto comienza deshabilitado; una configuración explícita ya existente se respeta. La asignación no dispara el mensaje «en camino»: ese aviso corresponde a la salida registrada.

Los mensajes incluyen el enlace; el de entrega incorpora la opción de solicitar modificación o cambio de productos. Las actualizaciones del turno se consultan en el enlace, sin generar un WhatsApp por cada parada.

La preferencia de envío es independiente de la activación/versión de las plantillas. Crear plantillas base no reactiva un check desmarcado. Para los nuevos eventos operativos, deshabilitar en el momento del cambio evita su envío retroactivo si se habilita después. Los mensajes ya en la cola conservan la política de envío existente; el reenvío manual y las pruebas manuales del canal siguen siendo acciones explícitas separadas.

Las transiciones operativas conservan una marca de notificación pendiente para recuperarse después de un fallo entre el registro y el encolado. La cola utiliza una clave por actualización, evitando duplicados al reintentar. Se conservan los reintentos y la trazabilidad del proveedor.

## Protección del enlace

El acceso se valida por hash SHA-256. Para reutilizar el enlace en mensajes posteriores se conserva también el token cifrado con AES-256-GCM, utilizando el servicio de cifrado configurado. Las consultas autenticadas no devuelven el token cifrado ni el token reutilizable. La generación explícita muestra su URL una sola vez.

Los enlaces anteriores que solo conservaban hash pueden actualizarse al necesitar su URL: se conserva el hash anterior como alias del mismo acceso para no romper el enlace del cliente. La renovación o revocación explícita invalida ambos accesos. Un enlace revocado o expirado no se reactiva automáticamente.

## Solicitudes de modificación o cambio

El cliente registra la solicitud desde el seguimiento, tanto para revisión previa como por disconformidad después de recibir el pedido. Puede ver su estado y la respuesta comercial. Repetir el mismo envío pendiente devuelve la misma solicitud.

La bandeja Solicitudes de cambio permite consultar y registrar la resolución. Se usan `tracking.links.read` para consulta y `tracking.links.manage` para resolución. Resolver documenta la atención; no cambia automáticamente el pedido, las existencias, una venta o un cobro. Una reposición o devolución debe realizarse mediante la operación comercial/operativa correspondiente.

La interfaz abre en pendientes y ofrece búsqueda por pedido, cliente o mensaje, filtros de estado y paginación 25/50/100. El detalle muestra el mensaje completo, la respuesta, su responsable y fecha. Conserva el borrador al cerrar el detalle o ante un error de guardado mientras se permanece en la bandeja. La resolución y su auditoría se guardan en la misma transacción; una resolución concurrente devuelve conflicto y actualiza el detalle. El cliente consulta la respuesta en su enlace de seguimiento; esta acción no envía mensajes por el canal.

API:

- `POST /api/public/tracking/:token/change-requests`: `{ message }`.
- `GET /api/order-change-requests`: contrato anterior, hasta 200 solicitudes priorizando pendientes.
- `GET /api/order-change-requests/page`: bandeja paginada (`page`, `limit`, `status`, `search`) y totales por estado dentro de la búsqueda.
- `GET /api/order-change-requests/:id`: detalle con responsable y fecha de resolución.
- `POST /api/order-change-requests/:id/resolve`: `{ response }`.
- `GET /api/notifications/summary`: totales de supervisión de todo el historial, sin limitarse a la primera página.
- `GET /api/notification-event-settings` y `POST /api/notification-event-settings`: preferencias por evento.

## Migraciones y operación

- `1720000049000-add-notification-event-settings.ts`: preferencias persistentes y usuario que las modifica.
- `1720000050000-unify-order-workflow.ts`: eventos, vistas de cobertura y etapa, historial independiente del enlace, acceso cifrado y solicitudes de cambio.

La variable `NOTIFICATION_WORKER_ENABLED=false` desactiva el trabajador para pruebas aisladas; no equivale a deshabilitar las preferencias ni elimina el encolado. El valor habitual es true.

El bloqueo global asume un único almacén. Antes de escalar a varios almacenes se debe segmentar el bloqueo y la asignación por almacén. La preparación completa sustituye la regla anterior que permitía confirmar una preparación reducida por falta de stock; las entregas parciales al cliente continúan registrándose como resultado de visita.

## Verificación

### Aplicación en la instalación Docker local — 25 de noviembre de 2026

Se reconstruyeron y desplegaron backend y frontend de `compose.yaml`. El canal se deshabilitó en la base operativa con auditoría antes de iniciar la nueva versión. Se conservan la credencial y las preferencias por evento; no se habilitó el canal durante las comprobaciones. El trabajador mantiene su configuración previa y respeta el canal apagado.

Las migraciones `ReliableNotificationDelivery1720000058000` y `NotificationOmissionHistory1720000059000` ya figuraban aplicadas al comenzar esta intervención. Se ejecutó el migrador de la nueva imagen y confirmó que no hay migraciones pendientes. El respaldo previo a la actualización está en `database/backups/pre-whatsapp-history-20261125-application.dump`, con permisos 600; las imágenes anteriores quedaron etiquetadas `pre-whatsapp-20261125`.

Validación posterior al despliegue: servicios saludables, `/healthz` del frontend y `/api/health` a través del proxy correctos. Los servicios compilados se verificaron sobre la base operativa con el proveedor bloqueado: historial de 107 registros, paginación y detalle correctos, 32 registros fallidos y ninguna omisión histórica identificable pendiente de reclasificar. En ese momento no había registros omitidos; su creación se comprobó en la base descartable. El reenvío de un registro fallido fue rechazado con estado 400 por canal deshabilitado. Los contadores operativos permanecieron en 107 intentos y 12 pruebas de canal, sin nuevas notificaciones ni llamadas al proveedor.

La aceptación aislada sobre el runtime recién construido aprobó 22 casos de flujo y 16 de mensajería, incluido reenvío manual, concurrencia, historial de omitidos y migración. Evidencia en `output/acceptance/icar-acceptance-1795647201046-98411/`; comprobaciones operativas y construcción en `output/deployment/whatsapp-history-20261125/`. La sesión visual abierta no estuvo disponible y la credencial inicial de administración no autenticó; no se cambiaron contraseñas ni permisos. La comprobación operativa autenticada por HTTP queda fuera de esta validación; el contrato HTTP sí se comprobó en la aceptación aislada y los servicios desplegados se comprobaron directamente.

### Historial de omisiones y reenvío manual — 25 de noviembre de 2026

Los eventos seleccionados para envío conservan ahora su notificación aunque el canal esté apagado: estado **OMITIDO**, motivo de omisión separado del último error, texto y destinatario originales. No se crea un intento de proveedor. Los checks de eventos desmarcados continúan sin generar avisos; el borrador sigue siendo silencioso.

La decisión de omitir queda persistida también antes de publicar los avisos de pedidos y seguimiento. Si se reactiva el canal antes del siguiente ciclo, esos avisos permanecen omitidos. Guardar la configuración apagada y usar «Deshabilitar envío» aplican la misma política a pendientes y reintentos. Un intento ya iniciado puede terminar y conserva su resultado real.

El historial incluye filtros con valores explícitos, paginación de servidor 25/50/100, detalle del motivo, intentos y vínculo al original de un reenvío. **Reenviar** se muestra para omitidos y fallidos, y requiere el permiso existente `notifications.resend`, un canal habilitado y un destinatario válido. Conserva el contenido original en un nuevo registro pendiente, registra auditoría en la misma transacción y bloquea solicitudes concurrentes o repetidas del mismo original. Si esa copia falla, puede reenviarse desde su propio registro. No permite reenviar enviados, entregados, pendientes, en proceso o en reintento automático. El texto del detalle recuerda revisar la vigencia del contenido y enlaces antiguos.

La migración `1720000059000-notification-omission-history.ts` agrega el estado y motivos de omisión. Reclasifica los fallos históricos cuyo motivo identifica explícitamente el canal deshabilitado y que no tienen identificador de proveedor. No inventa registros de mensajes que versiones anteriores nunca guardaron ni reactiva el canal.

Verificación actual: `npm --prefix backend run calidad` aprobado (192 pruebas unitarias y 10 pruebas administrativas); aceptación aislada `messaging` aprobada (22 casos de flujo y 16 de mensajería), incluyendo HTTP, apagado/reactivación, publicación tardía, doble reenvío concurrente, reenvío de un fallo y reversión/reaplicación de la migración sobre datos descartables. Evidencia: `output/acceptance/icar-acceptance-1795639445834-71352/messaging.log`. Frontend compilado en Docker; el build local vuelve a terminar con código 134. Revisión visual con datos ficticios: escritorio y móvil, estados omitido/fallido, bloqueo con canal apagado, reenvío, acceso al original, filtros, paginación, vacío y error. No se desplegó la versión ni se aplicó la migración a la instalación operativa.

### Mensajería confiable y secuencia visible — 25 de noviembre de 2026

El primer aviso actual es **Solicitar confirmación del pedido** (`PEDIDO_RECIBIDO`), al enviar el pedido. Le sigue **Pedido confirmado**. Guardar o editar el borrador es silencioso; su evento y plantilla se conservan por compatibilidad histórica y ya no aparece como un paso habilitable en la pantalla.

Los selectores de eventos y las tarjetas de plantillas comparten numeración: confirmación solicitada, confirmado, preparación, disponibilidad, preparado, asignado, salida, próxima entrega y resultados. Cobro, cancelación y cambios de recorrido indican que su momento depende de la operación. Cada paso permite abrir directamente la versión vigente para editarla. No se modifican las preferencias existentes.

La migración nueva `1720000058000-reliable-notification-delivery.ts` añade el registro persistente `pedidos_mensajes_salida`, el orden estable de cola, la vigencia del procesamiento y la conciliación de webhooks. No modifica migraciones anteriores ni habilita canales o eventos.

- Recibido, confirmado y cancelado guardan el aviso en la misma transacción que el pedido. Se conserva una copia de sus datos y se cifra el enlace de aprobación hasta publicarlo en la cola. Un fallo posterior se recupera sin duplicar el evento.
- La cola respeta la fecha del evento y un correlativo de desempate. Un pendiente, reintento o envío en procesamiento retiene los avisos posteriores del mismo pedido; otros pedidos pueden continuar. Un fallo definitivo deja continuar la cola y permanece visible para revisión manual.
- El trabajador recupera interrupciones en cada ciclo. La vigencia de un intento excede el timeout del proveedor; un trabajador vencido no puede sobrescribir su recuperación. Los resultados indeterminados requieren revisión manual para evitar un reenvío automático potencialmente duplicado.
- Intento y resultado se guardan juntos. Los webhooks anticipados se conservan y se aplican al conocer el identificador del proveedor. La deduplicación es transaccional y los eventos atrasados no degradan un estado entregado.
- Un HTTP 200 no basta: se comprueba que no haya rechazo en la respuesta y que exista un identificador de mensaje o la confirmación explícita `status: "SUCCESS"`. Esta última es una respuesta válida de la API de Mensajes aunque no incluya identificador. Se guarda como aceptada/enviada, sin inventar un ID ni marcar entrega al destinatario; los webhooks solo pueden asociarse cuando existe ID. Una respuesta ambigua queda fallida para revisión, sin reintento automático.

La migración `1720000060000-accept-successful-channel-tests.ts` corrige únicamente pruebas históricas con HTTP 200, respuesta exacta `{"status":"SUCCESS"}` y el error generado por ausencia de identificador. Conserva la respuesta original y la fecha, registra la corrección en auditoría y no modifica el canal ni reenvía mensajes. La suite aislada `channel-tests` verifica este formato, errores reales, persistencia, consulta del historial y reversión de la corrección.

La suite `npm --prefix backend run test:acceptance:isolated -- messaging` ejecuta primero el flujo integrado y después los casos de reintento ordenado, concurrencia, webhook anticipado/duplicado/atrasado, recuperación de interrupciones, rollback, recuperación del encolado, rechazo HTTP 200 y canal deshabilitado. Usa base descartable, red interna, trabajador desactivado y proveedor interceptado en memoria; no envía WhatsApp reales.

Validación: 192 pruebas unitarias y 10 pruebas de scripts administrativos aprobadas; 22 comprobaciones del flujo y 8 de mensajería aprobadas. Evidencia: `output/acceptance/icar-acceptance-1795636949840-51840/messaging.log`. Backend compilado y tipado; frontend compilado en Docker con las advertencias de tamaño existentes. El comando Angular del host terminó con código 134. La revisión de escritorio y móvil se realiza con datos ficticios, incluyendo edición y reapertura de versiones. La migración se probó en la base descartable; estos controles no despliegan los cambios sobre los servicios operativos.

La prueba `backend/scripts/order-workflow.acceptance.mjs` exige `DATABASE_NAME=icar_workflow_validation`; no debe ejecutarse sobre la base operativa. Genera escenarios identificables en una copia aislada que se elimina al finalizar la validación del entorno. El trabajador de WhatsApp permanece desactivado y se comprueba que no hay intentos reales de envío para sus pedidos.

La matriz y los resultados definitivos se mantienen en [Pruebas del flujo unificado](./pruebas-aceptacion-flujo-unificado-pedidos.md).

## Colores de estado en Pedidos y Preparación

La columna Estado y el detalle del pedido usan el estado operativo para elegir el color. Antes se utilizaba el estado comercial CONFIRMADO y todas las etapas posteriores aparecían con el mismo color.

| Estado | Color |
| --- | --- |
| Borrador | Gris |
| Recibido | Azul |
| Aprobado | Índigo |
| En preparación | Naranja |
| Disponible para preparar | Verde esmeralda |
| Preparado | Verde azulado |
| Asignado | Violeta |
| En reparto | Naranja |
| Entregado | Verde |
| Entrega parcial | Rosa |
| No entregado | Marrón |
| Cancelado | Rojo |

Cada etiqueta conserva el nombre del estado y combina fondo claro, texto oscuro y borde del mismo tono. La paleta compartida está definida en `frontend/src/app/modulos/pedidos/dominio/order-workflow.ts`.

Almacén → Preparación utiliza esta paleta según `operationalStatus`, con un icono
de verificación para Disponible para preparar y de reloj para En preparación.
El color no depende de que exista una preparación interna ni de su estado.

Verificación del ajuste visual: compilador Angular y compilación de producción Docker aprobados. Se comprobaron 12 combinaciones distintas, con contraste mínimo de texto/fondo de 4,52:1.

## Módulo por estado en Seguimiento

Actualización: 2 de noviembre de 2026. El diálogo de Seguimiento muestra el módulo al lado del estado actual y de cada evento del historial, conservando las fechas y horas reales de las transiciones.

| Estados | Módulo |
| --- | --- |
| Borrador, Recibido, Aprobado y Cancelado | Pedidos |
| En preparación (pendiente de cobertura / abastecimiento) | Producción |
| Disponible para preparar | Almacén |
| Preparado (traspasado), Asignado, En reparto y resultados de entrega | Distribución |

Esta identificación corresponde a la etapa del flujo; no crea transiciones ni cambia la disponibilidad del pedido. Un pedido con existencias suficientes puede pasar a Almacén sin esperar Producción.
