# Informe de evolución y aceptación de las seis iteraciones de ICAR

Fecha de corte: 23 de noviembre de 2026.

## 1 Propósito y resultado de la revisión

Las seis iteraciones de ICAR incorporan el circuito de seguridad, pedidos, producción, preparación, distribución, seguimiento y gestión comercial. Los documentos del proyecto registran ampliaciones y ajustes que precisaron las reglas iniciales, especialmente la reserva de toda la demanda, la separación entre producción y recepción, la preparación completa, la custodia de vehículos y la confirmación transaccional de cobros. Estos cambios deben explicarse como evolución del alcance implementado y relacionarse con su evidencia específica.

La campaña de aceptación del 22 de noviembre de 2026 conserva ejecuciones aprobadas para las suites de las seis iteraciones. Sin embargo, la correspondencia con los casos redactados en la tesis acredita **77 de 137 casos**; otros **60 permanecen diseñados**, con evidencia ausente o parcial, o con criterios que requieren conciliación. La aprobación de una suite no permite declarar aprobados todos los casos de su iteración. Tampoco demuestra, por sí sola, aceptación formal del usuario, recepción real de mensajes ni mejoras cuantificadas de productividad.

Este informe reúne la evolución funcional, los resultados verificables y seis apartados que pueden incorporarse al desarrollo de la tesis. Complementa la [guía de evidencias del trabajo dirigido](guia-evidencias-trabajo-dirigido.md), cuyo propósito es organizar las fuentes. La revisión abarcó los 36 documentos Markdown existentes en `docs`, las matrices y los registros de `evidencias-td`, con contraste puntual del código vigente. Su elaboración no ejecutó nuevas pruebas ni modificó la aplicación.

### 1.1 Versión y criterio de evidencia

La base de la campaña es el commit `fbad7a810a238ced4a38badbf2dde9d29edb3213`. La repetición R2 de Distribución y del flujo unificado incorpora cambios sin commit en los dos scripts de aceptación para utilizar el contrato vigente de despacho. Los hashes de ambos archivos coinciden con el [registro de la versión probada](../evidencias-td/revisiones/vehicle-dispatch-2026-11-22/R2/version-probada.json). Por ello, esa ejecución debe citarse como **commit base más ajustes de los scripts**, sin atribuirla exclusivamente al commit.

Se distingue entre una regla implementada, un caso diseñado, una ejecución aprobada y una revisión visual. Los documentos históricos conservan valor para explicar decisiones anteriores; cuando difieren del comportamiento actual se utiliza la implementación posterior y la evidencia correspondiente. Los identificadores CP se repiten entre documentos: toda referencia debe incluir iteración, suite y comportamiento, además del código del caso.

## 2 Resultados de aceptación disponibles

### 2.1 Ejecuciones por iteración

Los resultados siguientes proceden de registros del 22 de noviembre de 2026. Las cifras describen comprobaciones dentro de cada suite; no se suman como casos únicos de la tesis.

| Iteración | Aceptación registrada | Evidencia |
| --- | --- | --- |
| I1 Seguridad y maestros | 22 comprobaciones aprobadas; recuperación administrativa con 9 aprobadas | [Resultados I1](../evidencias-td/I1/tabla-5.4.md) |
| I2 Pedidos y Almacén | 47 comprobaciones aprobadas | [Resultados I2](../evidencias-td/I2/tabla-5.4.md) |
| I3 Producción | 27 de Producción, 12 de planta y recepción, 6 de solicitudes; alcance por áreas aprobado sin recuento informado | [Resultados I3](../evidencias-td/I3/tabla-5.4.md) |
| I4 Preparación y Distribución | 47 comprobaciones aprobadas en R2 | [Resultado I4 R2](../evidencias-td/revisiones/vehicle-dispatch-2026-11-22/R2/I4-E01/resumen.md) |
| I5 Seguimiento y mensajería | 9 comprobaciones aprobadas; integración real con WhatsApp no realizada | [Resultados I5](../evidencias-td/I5/tabla-5.4.md) |
| I6 Ventas y cobranzas | 19 comprobaciones aprobadas | [Resultados I6](../evidencias-td/I6/tabla-5.4.md) |

El [flujo unificado R2](../evidencias-td/revisiones/vehicle-dispatch-2026-11-22/R2/TR-WF/resumen.md) registra otras 22 comprobaciones aprobadas sobre reglas que atraviesan varias iteraciones. La [verificación de calidad backend](../evidencias-td/revisiones/vehicle-dispatch-2026-11-22/calidad-backend/resumen.md) registra tamaño de archivos, compilación, tipos, 180 pruebas Vitest en 44 archivos y 10 pruebas node:test aprobadas. Estas regresiones se superponen con pruebas enfocadas y se mantienen separadas de los resultados de aceptación.

La campaña vigente reúne 18 grupos de evidencia: 16 conservan su ejecución inicial y 2 utilizan R2. Los intentos anteriores de I4 y del flujo permanecen archivados. Primero fallaron por el contrato antiguo de rutas; en R1 faltaron, respectivamente, repetir el traspaso tras cancelar una ruta y configurar el canal sintético para probar el encolado. R2 completó esas precondiciones y conservó los controles de negocio. No se cambió la aplicación para obtener la aprobación. [Informe de ejecución](../evidencias-td/INFORME.md).

### 2.2 Correspondencia con los casos de la tesis

| Iteración | Total de casos | Aprobados | Diseñados |
| --- | ---: | ---: | ---: |
| [I1](../evidencias-td/I1/casos-5.2.csv) | 12 | 12 | 0 |
| [I2](../evidencias-td/I2/casos-5.2.csv) | 20 | 19 | 1 |
| [I3](../evidencias-td/I3/casos-5.2.csv) | 22 | 20 | 2 |
| [I4](../evidencias-td/I4/casos-5.2.csv) | 26 | 15 | 11 |
| [I5](../evidencias-td/I5/casos-5.2.csv) | 26 | 6 | 20 |
| [I6](../evidencias-td/I6/casos-5.2.csv) | 31 | 5 | 26 |
| Total | 137 | 77 | 60 |

Las matrices vigentes no clasifican casos como bloqueados o fallidos. Esto no elimina los fallos de ejecución históricos ni convierte los 60 casos diseñados en aprobados. Una prueba que cubre parte de la expectativa conserva esa limitación. Los casos DOM-04 a DOM-08 permanecen pendientes fuera de este universo de 137 casos.

La cobertura V8 registrada en la campaña inicial fue de **22,79 % de líneas, 22,70 % de ramas y 27,28 % de funciones**. No se volvió a medir en R2 y no incorpora aceptación HTTP, node:test ni revisión visual. Es una medición de instrumentación del código, distinta de la correspondencia entre requisitos y casos de la tesis. [Cobertura y procedencia](../evidencias-td/INFORME.md).

## 3 Desarrollo y resultados de las seis iteraciones

Los apartados siguientes presentan redacción incorporable a la tesis. En cada iteración se separan el alcance desarrollado, sus ajustes y el resultado de la verificación.

### 3.1 Primera iteración Seguridad y maestros administrativos

**Alcance y evolución.** La primera iteración estableció la autenticación, la gestión de sesiones, los permisos por rol, la auditoría y los maestros de usuarios, clientes, domicilios y zonas de reparto. El control de acceso se aplicó también en el servidor, incluyendo la restricción de cada cliente a sus propios datos. Esta base permitió integrar los procesos posteriores con responsables identificados y operaciones trazables.

Durante la evolución se unificó la administración de la cuenta con el registro del cliente, se incorporaron códigos de identificación y se separó el nombre de usuario de los datos comerciales. La baja lógica del cliente conserva sus relaciones históricas y revoca sus sesiones. Los domicilios activos y predeterminados permiten mantener la continuidad del pedido; al inactivar el domicilio predeterminado se selecciona otro activo según la regla definida. En Producción, la asignación de áreas a usuarios sustituyó el alcance anterior por líneas. La navegación administrativa agrupó las configuraciones según permisos.

**Resultado y límite.** La suite principal registra 22 comprobaciones aprobadas y la recuperación administrativa otras 9. Existen tres pruebas unitarias específicas de domicilios y un grupo de 19 pruebas de seguridad y maestros. La matriz de la tesis acredita sus 12 casos de esta iteración. Este resultado no incluye automáticamente todas las ampliaciones posteriores: DOM-04 a DOM-08 requieren evidencia adicional y las matrices de zonas o navegación no sustituyen una nueva revisión visual.

Fuentes de desarrollo: [Iteración 1](iteracion-1.md), [usuarios](pruebas-aceptacion-usuarios.md), [clientes](pruebas-aceptacion-clientes.md), [domicilios](pruebas-aceptacion-domicilios-cliente.md), [zonas](pruebas-aceptacion-zonas-reparto.md) y [Configuraciones](pruebas-aceptacion-menu-configuraciones.md). Evidencia: [tabla I1](../evidencias-td/I1/tabla-5.4.md).

### 3.2 Segunda iteración Catálogo pedidos y Almacén

**Alcance y evolución.** La segunda iteración integró el catálogo de productos y presentaciones, precios por tipo de cliente, inventario y ciclo de creación, revisión y confirmación de pedidos. Los precios se organizaron para Público, Minorista, Distribuidor y Mayorista mediante una matriz con actualización controlada. La programación distingue creación, cierre, preparación y entrega conforme al calendario de la zona y a los parámetros de cierre. El carrito persistente conserva un borrador por cliente y guarda sus cambios sin generar avisos de borrador; el envío explícito origina el pedido recibido.

La reserva evolucionó hacia el registro de toda la demanda confirmada. La disponibilidad se calcula como existencia física menos reserva y puede ser negativa. Este resultado expresa demanda pendiente de cobertura; no autoriza a asignar las mismas unidades físicas a varios pedidos. La cobertura utiliza prioridad por creación y respeta las cantidades ya separadas. Deben distinguirse la reserva total, la cobertura física, la separación para preparar y el descuento de existencias. El valor histórico del detalle utilizado en Producción tampoco equivale al reservado global actual.

Almacén incorporó consultas de físico, reservado y disponible, Kardex y solicitudes de abastecimiento. Estas solicitudes admiten varias operaciones para una fecha, con códigos y vínculos independientes, devolución con motivo, corrección y reenvío. La visualización conserva productos con existencias o reservas, aunque su físico sea cero. La cancelación permitida libera la reserva sin descontar físico por ese solo acto.

**Resultado y límite.** Se registran 47 comprobaciones de aceptación y 68 pruebas unitarias enfocadas aprobadas. De los 20 casos de la tesis, 19 están acreditados. El CP-20 exige un umbral fijo de 24 horas que no coincide con la regla de cierre configurable verificada; debe revisarse su expectativa y dejar trazabilidad del cambio antes de reclasificarlo. Las mejoras de formularios y reportes requieren evidencia visual específica.

Fuentes de desarrollo: [Iteración 2](iteracion-2.md), [productos](pruebas-aceptacion-productos.md), [precios](pruebas-aceptacion-precios-por-tipo.md), [programación](pruebas-aceptacion-programacion-pedidos.md), [carrito](pruebas-aceptacion-carrito-borrador.md), [confirmación](pruebas-aceptacion-pedidos-confirmacion-whatsapp.md), [Almacén](pruebas-aceptacion-almacen.md) y [solicitudes](pruebas-aceptacion-solicitudes-abastecimiento.md). Evidencia: [tabla I2](../evidencias-td/I2/tabla-5.4.md) y [pendiente I2](../evidencias-td/I2/manual-pendiente.md).

### 3.3 Tercera iteración Planificación producción y recepción

**Alcance y evolución.** La tercera iteración transformó la demanda elegible en órdenes de producción con trazabilidad de sus fuentes. La consolidación se realiza por presentación y conserva sus unidades y factores. El requerimiento combina el faltante previamente calculado, la solicitud comercial para stock y el ajuste técnico por lote o capacidad. Estos componentes se mantienen diferenciados para explicar por qué la cantidad planificada puede superar la demanda comercial. Las solicitudes enviadas originan órdenes principales o complementarias sin perder su vínculo de procedencia.

La emisión fija el plan de la orden; su ejecución continúa admitiendo los registros autorizados de inicio, producción, entregas, incidencias y cierre. La asignación por áreas delimita las operaciones y los datos devueltos por el servidor. El seguimiento distingue porcentaje producido y porcentaje recibido, calculados sobre cantidades planificadas por presentación. Así se evita sumar unidades incompatibles o interpretar una entrega de Producción como existencia disponible en Almacén.

La producción puede registrarse mediante entregas parciales. El incremento físico ocurre cuando Almacén acepta la recepción, con protección frente a duplicados. El cierre ordinario y el cierre incompleto responden a condiciones distintas; este último exige justificación. Los reportes diarios y por orden conservan alcance por áreas, fecha local y comparación entre cantidades planificadas y producidas. El alcance desarrollado no comprende formulación, materias primas, maquinaria ni predicción de demanda.

**Resultado y límite.** Los registros acreditan 27 comprobaciones de Producción, 12 de planta y recepción, 6 de solicitudes y la suite de alcance por áreas aprobada sin recuento informado. Se añaden 10 pruebas de arquitectura y composición. La tesis cuenta con 20 casos acreditados de 22. Para CP-33 falta incluir simultáneamente pedidos borradores, recibidos y confirmados y demostrar la exclusión de los no elegibles. CP-36 requiere corregir la expectativa de una fila por producto para representar la agrupación vigente por presentación.

Fuentes de desarrollo: [Iteración 3](iteracion-3.md), [producción neta](pruebas-aceptacion-produccion-neta.md), [planta](pruebas-aceptacion-produccion-planta.md), [seguimiento de órdenes](seguimiento-ordenes-produccion.md), [reportes](pruebas-aceptacion-reportes-produccion.md) y [solicitudes](pruebas-aceptacion-solicitudes-abastecimiento.md). Evidencia: [tabla I3](../evidencias-td/I3/tabla-5.4.md) y [pendientes I3](../evidencias-td/I3/manual-pendiente.md).

### 3.4 Cuarta iteración Preparación distribución y custodia

**Alcance y evolución.** La cuarta iteración organizó la preparación de pedidos, asignación de recursos, rutas, salida, resultados de visitas y liquidación operativa. La interfaz distingue Preparar y Entregar a Distribución. La confirmación de una preparación y su traspaso requieren cantidades completas y verificadas; el traspaso determina la etapa pública Preparado. La salida de la ruta realiza el descuento físico y el consumo de reserva. Esta secuencia mantiene separados la verificación interna, la entrega de custodia y el movimiento de inventario.

La gestión vehicular incorporó un despacho que identifica vehículo, responsable, zonas y kilometraje. Las rutas se vinculan mediante `vehicleDispatchId` y derivan de él sus recursos. La capacidad se valida a partir de cantidades preparadas y pesos por presentación. Una asignación bajo custodia no permite sustituir directamente el vehículo. El recorrido alternativo exige cancelar la ruta con historial, devolver el vehículo, crear y entregar otro despacho, repetir el traspaso de la preparación y reasignarla.

La entrega parcial al cliente sigue siendo posible después de una preparación completa. Cuando existe retorno, el distribuidor lo envía y Almacén acepta las cantidades físicas; la ruta permanece abierta hasta que el distribuidor finaliza la liquidación. La devolución del vehículo exige cerrar las rutas correspondientes. La entrega en fábrica registra lo efectivamente entregado sin crear ruta ni asignar vehículo. El módulo Resumen presenta información del flujo integrado; no constituye una séptima iteración. No se implementaron GPS ni optimización automática de recorridos.

**Resultado y límite.** R2 registra 47 comprobaciones aprobadas: conserva los 46 identificadores anteriores con los ajustes del contrato vigente y añade DV-CONTRATO. Los controles incluyen capacidad, custodia, salida concurrente, cantidades, reservas, ventas y retornos. La matriz de la tesis acredita 15 de 26 casos. Entre los pendientes figuran vehículo inactivo, coordenadas ausentes, secuencias inválidas, mapa visual, rollback inducido de salida y consultas ajenas con la respuesta esperada. Los identificadores coincidentes entre tesis y script no prueban equivalencia de escenarios.

Fuentes de desarrollo: [Iteración 4](iteracion-4.md), [preparación y distribución](pruebas-aceptacion-preparacion-distribucion-refactor.md), [capacidad](pruebas-aceptacion-capacidad-vehiculos.md), [despacho](pruebas-aceptacion-despacho-vehiculos.md) y [entregas y retornos](pruebas-aceptacion-entrega-ventas-retornos.md). Evidencia vigente: [I4 R2](../evidencias-td/revisiones/vehicle-dispatch-2026-11-22/R2/I4-E01/resumen.md) y [pendientes I4](../evidencias-td/I4/manual-pendiente.md).

### 3.5 Quinta iteración Seguimiento público y mensajería

**Alcance y evolución.** La quinta iteración incorporó seguimiento público mediante enlaces protegidos, historial del pedido y notificaciones asociadas a eventos. El historial pertenece al pedido y se conserva al renovar o revocar el enlace. La proyección pública informa la etapa y el turno según las visitas anteriores pendientes; se actualiza periódicamente y no representa geolocalización en tiempo real. Las solicitudes del cliente se registran para atención comercial sin modificar automáticamente cantidades, inventario o documentos.

La implementación utiliza un hash para validar el token y una representación cifrada para recuperar un enlace reutilizable. La cola persistente controla duplicados mediante claves asociadas al pedido, evento y discriminador del evento o versión; la proximidad de entrega utiliza su condición específica. Los reintentos se limitan a fallos recuperables y a la política configurada. La conciliación permite tratar trabajos pendientes después de reinicios. El canal dispone de habilitación global, selección de eventos y versiones de plantillas; reactivarlo no implica enviar retroactivamente todos los eventos anteriores.

**Resultado y límite.** La suite principal registra 9 comprobaciones aprobadas y las pruebas del adaptador, cola y configuración registran 24 aprobadas con simulación. El flujo unificado aporta verificaciones de historial, turno y preferencias. La campaña mantuvo deshabilitado el trabajador de notificaciones y comprobó ausencia de intentos de envío real. Por tanto, estos resultados acreditan comportamientos internos y no recepción efectiva en WhatsApp. De los 26 casos de la tesis, 6 están acreditados; los restantes requieren completar, entre otros, callbacks válidos y duplicados, agotamiento de reintentos, fallo definitivo, reenvío autorizado y límites de frecuencia. CP-106 necesita conciliar su expectativa histórica anterior a la integración de I6.

Fuentes de desarrollo: [Iteración 5](iteracion-5.md), [matriz de seguimiento](pruebas-aceptacion-seguimiento-mensajeria.md), [informe histórico de mensajería](informe-seguimiento-mensajeria.md) y [flujo vigente](implementacion-flujo-unificado-pedidos.md). Evidencia: [tabla I5](../evidencias-td/I5/tabla-5.4.md) y [pendientes I5](../evidencias-td/I5/manual-pendiente.md).

### 3.6 Sexta iteración Ventas cobros y cuentas por cobrar

**Alcance y evolución.** La sexta iteración integró las entregas efectivas con ventas, comprobantes internos, cobros y cuentas por cobrar. La venta se genera junto con el resultado de la entrega dentro de la misma transacción, incluida la entrega en fábrica. Sus cantidades corresponden a lo entregado y sus precios proceden del detalle histórico del pedido. Los códigos comerciales de venta y cobro permiten identificar las operaciones y sus relaciones, mientras los recursos de la API conservan sus identificadores técnicos.

La cobranza distingue registro y confirmación. La interfaz permite anticipar la distribución de un abono desde la nota más antigua o seleccionar notas completas; el servidor valida los importes en centavos, la suma exacta de aplicaciones y los saldos disponibles. Registrar un cobro no reduce la deuda. Al confirmarlo se bloquean los registros correspondientes y se actualizan aplicaciones, saldos, estados e historial dentro de una transacción. Las anulaciones generan contramovimientos y conservan la trazabilidad. La notificación de cobro se publica después de confirmar la transacción, de modo que un fallo de mensajería no revierte el pago.

La consulta agrupa deuda por cliente y permite revisar cartera, antigüedad y estado de cuenta, con exportaciones auditadas. El comprobante tiene carácter interno y no tributario. El alcance no incorpora facturación fiscal, pasarela de pago, conciliación bancaria, contabilidad general, anticipos ni multimoneda.

**Resultado y límite.** La suite registra 19 comprobaciones aprobadas y las pruebas unitarias de cálculos y documentos otras 10. La correspondencia con la tesis acredita 5 de 31 casos, porque varias expectativas contienen condiciones adicionales no aisladas por la suite. Quedan por completar escenarios como cambio de precio posterior, correlativos concurrentes, pagos de varias ventas, referencias de transferencia, sobreaplicación, pago de cliente ajeno, cancelación total del saldo e inyección de fallos. La respuesta HTTP y la firma de un PDF no acreditan la corrección visual de su contenido.

Fuentes de desarrollo: [Iteración 6](iteracion-6.md) y [entregas y ventas](pruebas-aceptacion-entrega-ventas-retornos.md). Evidencia: [tabla I6](../evidencias-td/I6/tabla-5.4.md) y [pendientes I6](../evidencias-td/I6/manual-pendiente.md).

## 4 Mejoras transversales y decisiones de implementación

### 4.1 Continuidad del proceso operativo

El flujo unificado relaciona demanda, reserva, cobertura física, producción, recepción, preparación, distribución y seguimiento. La prioridad de cobertura evita asignar dos veces el mismo físico y conserva las cantidades separadas. Producción aporta existencias únicamente mediante recepción aceptada; Preparación verifica cantidades completas; Distribución distingue custodia, salida, visita y retorno. La venta utiliza la entrega efectiva y el cobro confirmado modifica el saldo comercial. Esta integración constituye una mejora transversal y debe describirse una vez, con referencias desde las iteraciones afectadas.

La [definición inicial del flujo](flujo-pedido-seguimiento-definicion.md) documenta la propuesta. La [implementación](implementacion-flujo-unificado-pedidos.md), la [matriz de aceptación](pruebas-aceptacion-flujo-unificado-pedidos.md) y el [resultado R2](../evidencias-td/revisiones/vehicle-dispatch-2026-11-22/R2/TR-WF/resumen.md) permiten explicar su evolución y verificación. En particular, la propuesta temprana de avisos de borrador fue sustituida por guardado silencioso y envío explícito.

### 4.2 Organización y mantenibilidad

ICAR conserva un monolito modular organizado por dominios, con backend NestJS y TypeORM, frontend Angular y PrimeNG y persistencia PostgreSQL. La reorganización distribuyó responsabilidades y redujo el tamaño de los archivos mediante separación de servicios, componentes y contratos. Producción actúa como referencia de capas internas y composición, con modelos y puertos independientes. No corresponde afirmar que todos los módulos alcanzaron el mismo grado de separación.

Las doce etapas técnicas descritas en la [evolución arquitectónica](arquitectura-organizacion-codigo.md) son etapas de reorganización del código, distintas de las seis iteraciones funcionales. Debe utilizarse su estado final y no trasladar pendientes históricos ya resueltos. Las migraciones incrementales conservan la evolución del esquema. El [stack tecnológico](stack-tecnologico.md) aporta contexto, mientras las versiones exactas deben obtenerse de los manifiestos y locks de la versión citada.

### 4.3 Reportes y documentos del sistema

Los generadores compartidos unifican estructura, paginación y exportaciones, conservando variantes para comprobantes y tickets térmicos. El perfil PDF predeterminado utiliza ahorro de tinta; el perfil corporativo permanece disponible. Por ello, la tesis no debe describir todos los PDF actuales como documentos obligatoriamente coloreados con logo. La revisión visual de cada reporte sigue siendo una comprobación distinta de su generación o descarga. [Formato de reportes](formato-reportes.md) y [generador PDF vigente](../backend/src/compartido/reportes/icar-pdf-report.ts).

## 5 Conciliaciones necesarias en la tesis

La siguiente matriz identifica afirmaciones históricas que deben actualizarse. Los documentos anteriores pueden conservarse como antecedentes, indicando cuándo y por qué cambió la regla.

| Tema | Afirmación que debe revisarse | Regla o tratamiento vigente |
| --- | --- | --- |
| Reservas | Reservar solo lo cubierto físicamente | Reservar toda la demanda; disponibilidad global puede ser negativa y cobertura física no se duplica |
| Programación | Anticipación fija de 24 horas para todos los casos | Explicar calendario y cierre configurable; conciliar CP-20 |
| Consolidación | Una única fila por producto | Agrupar por presentación y conservar sus factores; conciliar CP-36 |
| Producción | Toda la orden queda sin cambios al emitir | Se fija el plan; continúa la ejecución autorizada |
| Áreas | El frontend garantiza por sí solo el alcance | El backend filtra y autoriza; la interfaz presenta ese resultado |
| Preparación | Confirmación parcial o un único paso Despachar | Preparación completa, confirmación y entrega a Distribución diferenciadas |
| Vehículos | Sustitución directa antes de salir | La custodia protege la asignación; utilizar el recorrido de cancelación y nuevo despacho |
| Retornos | Almacén liquida automáticamente la ruta al recibir | Almacén recibe el físico; después el distribuidor finaliza |
| Enlaces | Se almacena únicamente el hash del token | Hash de validación y token cifrado para reutilizar el enlace |
| Mensajería | Avisos de borrador o recuperación pendiente tras reinicio | Borrador silencioso; cola y conciliación implementadas, con límites de prueba externa |
| Cobros | La suma mostrada en pantalla confirma la deuda pagada | El backend valida y la confirmación transaccional actualiza saldos |
| Reportes | Todos los PDF llevan necesariamente el diseño corporativo | Perfil de ahorro de tinta predeterminado y variantes documentadas |
| Resultados | Todos los casos de una iteración aprobaron porque pasó su suite | Citar cada matriz: 77 casos acreditados y 60 diseñados |

La matriz se sustenta en los documentos y evidencias enlazados en los apartados 3 y 4. Para el tratamiento del enlace se contrastó además la [generación de seguimiento](../backend/src/modulos/seguimiento-mensajeria/tracking.01-generate.ts); para custodia y retornos, la [revisión R2](../evidencias-td/INFORME.md).

El [consolidado histórico de aceptación](pruebas-aceptacion-consolidadas.md) presenta cifras incompatibles entre su encabezado, tabla y criterio de cierre: 167, 156 y 170. No deben trasladarse como un total único vigente. La tesis debe utilizar los resultados fechados por suite y la matriz de 137 casos, explicando que miden universos distintos. Del mismo modo, una ruta de código antigua o un mismo identificador CP no bastan para acreditar correspondencia con la implementación actual.

## 6 Incorporación en el proyecto y en la tesis

### 6.1 Ubicación sugerida

| Destino | Contenido que puede incorporarse |
| --- | --- |
| Desarrollo de I1 a I6 en los apartados 3.2 a 3.7 | El apartado correspondiente de la sección 3 de este informe, adaptando la numeración y manteniendo sus límites |
| Cierre del desarrollo por iteraciones | Integración del proceso y mejoras transversales de la sección 4 |
| Pruebas y resultados | Tablas de la sección 2 con fecha, versión y enlace a evidencias |
| Discusión de cambios respecto de la planificación | Matriz de la sección 5 y justificación funcional de cada iteración |
| Anexos técnicos | Matrices CSV de casos, resúmenes, logs, versión probada y registros de intentos anteriores |

Las historias HU de los documentos de desarrollo sirven para localizar el alcance inicial; la correspondencia con la tesis debe comprobarse por descripción y expectativa. Al insertar estos resultados, debe conservarse la diferencia entre una ampliación implementada, una prueba aprobada y una comprobación pendiente. Los cinco ajustes previamente revisados en los fragmentos de código quedan integrados en Producción, áreas, Preparación, mensajería y cobros; no deben contarse como cinco iteraciones adicionales.

### 6.2 Trabajo pendiente priorizado

**Primero, conciliar requisitos.** Revisar CP-20, CP-36 y CP-106 con la regla vigente, conservando la expectativa anterior y la justificación de su cambio. Actualizar términos de preparación, custodia y retornos en texto, diagramas y casos. Esta tarea documental no equivale a ejecutar ni aprobar los escenarios revisados.

**Después, completar los casos sin evidencia suficiente.** Utilizar las listas de pendientes de [I2](../evidencias-td/I2/manual-pendiente.md), [I3](../evidencias-td/I3/manual-pendiente.md), [I4](../evidencias-td/I4/manual-pendiente.md), [I5](../evidencias-td/I5/manual-pendiente.md) e [I6](../evidencias-td/I6/manual-pendiente.md), además de los domicilios pendientes. Mensajería y cobranzas concentran 46 de los 60 casos diseñados; su prioridad deriva de esa brecha documental y de los escenarios específicos pendientes, no de una afirmación de fallo de esos módulos.

**Finalmente, completar evidencia visual y aceptación del usuario.** Documentar navegación móvil, mapa, formularios, tickets, comprobantes y exportaciones con resultados observados. Las pruebas de persistencia deben conservar versión, datos sintéticos, entorno descartable, resultado esperado, resultado obtenido y evidencia. La aceptación formal debe identificar responsable, fecha, alcance y observaciones. Un envío real de WhatsApp, si se decide evaluarlo, constituye una campaña externa separada; no forma parte de los resultados aquí reportados.

### 6.3 Texto de cierre para el capítulo

El desarrollo de ICAR avanzó mediante seis iteraciones funcionales y ajustes transversales que integraron los procesos comerciales y operativos. Las reglas evolucionaron para distinguir demanda reservada, disponibilidad física, producción, recepción, custodia, entrega efectiva y aplicación de cobros. La documentación de aceptación permite relacionar estos cambios con ejecuciones técnicas fechadas y conservar sus límites. Al corte del 23 de noviembre de 2026, las matrices acreditan 77 de los 137 casos definidos en la tesis; los 60 restantes requieren completar evidencia o conciliar su expectativa. Este resultado sustenta los comportamientos verificados y delimita el trabajo de validación pendiente, sin atribuir al sistema impactos de productividad ni aceptación integral que no han sido medidos.

## 7 Trazabilidad de las fuentes

Los 36 documentos de `docs` revisados quedan enlazados en este informe: las seis iteraciones en la sección 3; las matrices específicas junto al módulo correspondiente; flujo y arquitectura en la sección 4; consolidado en la sección 5; guía general en la sección 1. Los resultados actuales proceden de [evidencias de ejecución](../evidencias-td/INFORME.md), de las seis tablas por iteración y de las matrices CSV vinculadas en la sección 2.

Las fuentes históricas se conservan con sus resultados originales. Este informe establece una síntesis con fecha de corte y no reclasifica casos, reemplaza logs ni modifica los registros de ejecución. Para una actualización futura, deben revisarse primero la versión probada y los escenarios cubiertos, y luego recalcular la correspondencia con los casos de la tesis.
