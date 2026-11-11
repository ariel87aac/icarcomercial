# Guía de pruebas de aceptación y mejoras para el trabajo dirigido — ICAR

Fecha de elaboración: **9 de noviembre de 2026**.

## 1. Propósito y alcance de la guía

Este documento organiza las fuentes del repositorio para redactar los apartados de desarrollo por iteraciones, pruebas, resultados y mejoras del trabajo dirigido. Reúne las seis iteraciones funcionales, sus ampliaciones posteriores y las mejoras técnicas transversales. Es un índice comentado: las matrices enlazadas conservan el detalle de precondiciones, acciones, resultados esperados e identificadores de cada caso.

Las rutas de los enlaces son relativas a este archivo. Los comandos se ejecutan desde la raíz del repositorio. Los resultados históricos pertenecen a la versión y al entorno descritos por su fuente; **la elaboración de esta guía no ejecutó nuevamente las suites de aceptación**.

### Cómo interpretar la evidencia

| Categoría | Significado para la redacción académica |
| --- | --- |
| Caso definido | Existe un escenario con resultado esperado; no demuestra que haya sido ejecutado. |
| Implementado | La fuente describe el comportamiento incorporado; no equivale a aceptación aprobada. |
| Ejecución documentada | Un documento registra una ejecución y su resultado; citar fecha, entorno y limitaciones disponibles. |
| Registro local localizado | Se comprobó que el archivo de log existe y contiene el resultado indicado; sigue siendo una ejecución histórica. |
| Prueba unitaria o de composición | Verifica reglas o colaboración de componentes; no sustituye aceptación HTTP con PostgreSQL. |
| Revisión visual | Verifica presentación e interacción; la compilación por sí sola no acredita este resultado. |

No sumar ejecuciones de regresión, pruebas unitarias y matrices manuales como si fueran casos de aceptación distintos. Los códigos se repiten históricamente: citar siempre **iteración/suite + código**, por ejemplo `I2–CP-33`, `I3–CP-33` o `Flujo–WF-03`.

## 2. Mapa general por iteraciones y módulos

| Iteración | Módulos o responsabilidades | Documento principal | Suite principal actual |
| --- | --- | --- | --- |
| I1 | Seguridad, autenticación, usuarios, roles, auditoría, clientes, domicilios, zonas y días de reparto | [Iteración 1](iteracion-1.md) | [iteration-one.acceptance.mjs](../backend/scripts/iteration-one.acceptance.mjs) |
| I2 | Productos, catálogo, precios, Almacén, inventario, reservas y Pedidos | [Iteración 2](iteracion-2.md) | [iteration-two.acceptance.mjs](../backend/scripts/iteration-two.acceptance.mjs) |
| I3 | Producción, planificación, áreas, ejecución, entregas y recepción en Almacén | [Iteración 3](iteracion-3.md) | [iteration-three.acceptance.mjs](../backend/scripts/iteration-three.acceptance.mjs) |
| I4 | Preparación, Distribución, vehículos, rutas, despacho, resultados de entrega y Resumen | [Iteración 4](iteracion-4.md) | [iteration-four.acceptance.mjs](../backend/scripts/iteration-four.acceptance.mjs) |
| I5 | Seguimiento público, mensajería, plantillas, canal y notificaciones | [Iteración 5](iteracion-5.md) | [iteration-five.acceptance.mjs](../backend/scripts/iteration-five.acceptance.mjs) |
| I6 | Ventas, comprobantes internos, cobros, cuentas por cobrar y reportes comerciales | [Iteración 6](iteracion-6.md) | [iteration-six.acceptance.mjs](../backend/scripts/iteration-six.acceptance.mjs) |

El [consolidado de aceptación](pruebas-aceptacion-consolidadas.md) reúne casos de las seis iteraciones y ajustes. Sirve como índice histórico, pero sus cifras globales requieren conciliación: véase la sección 10. Resumen tiene cobertura integrada con I4 y el flujo operativo; no se localizó una suite de aceptación exclusiva para ese módulo.

## 3. Primera iteración — Seguridad y maestros administrativos

**Aporte inicial:** autenticación, renovación y cierre de sesión, permisos por rol, alcance por cliente, auditoría, usuarios internos y maestros de clientes, domicilios y zonas. La fuente principal vincula las historias **HU-01 a HU-07**.

| Mejora o grupo de pruebas | Fuente detallada | Datos útiles para el trabajo dirigido |
| --- | --- | --- |
| Usuarios y alcance de Producción | [Usuarios](pruebas-aceptacion-usuarios.md) | Códigos automáticos, restricciones de eliminación, datos de acceso y sustitución del alcance por líneas por la asignación de áreas. Consultar los casos USU y las regresiones registradas. |
| Cliente y cuenta unificados | [Clientes](pruebas-aceptacion-clientes.md) | Cuenta administrada desde el cliente, nombre de usuario independiente, sincronización de contacto, búsqueda por código, filtros, baja lógica y conservación del historial. |
| Domicilios activos y predeterminados | [Domicilios](pruebas-aceptacion-domicilios-cliente.md) | DOM-01 a DOM-08: selección predeterminada, sustitución al inactivar, continuidad del carrito e historial. La fuente del 2/11/2026 registra tres pruebas específicas aprobadas; otros casos figuran como implementados o conservados. |
| Zonas y días de reparto | [Zonas de reparto](pruebas-aceptacion-zonas-reparto.md) | Casos ZR: inactivación de zonas, baja lógica de días, reactivación sin duplicados y auditoría. La matriz de resultados esperados no constituye por sí sola un acta de ejecución. |
| Administración y navegación | [Menú Configuraciones](pruebas-aceptacion-menu-configuraciones.md) | CFG-01 a CFG-08: agrupación de accesos, permisos, selección, menú móvil y reutilización de pantallas. También afecta Vehículos y Mensajería. |
| Recuperación administrativa | [Aceptación de recuperación](../backend/scripts/recover-admin.acceptance.mjs) y [pruebas del ejecutor](../backend/scripts/recover-admin.test.mjs) | Recuperación controlada del administrador y auditoría; dispone de suite aislada `admin-recovery`. No confundir el comando operativo de recuperación con su prueba. |

**Evidencia automatizada de referencia:** la suite I1 cubre acceso válido e inválido, cuentas inactivas, aislamiento entre clientes, permisos, auditoría, duplicidad, coordenadas, códigos, cuentas y baja lógica. Para describir la política vigente de credenciales y cambio inicial, usar la versión actual de [Iteración 1](iteracion-1.md), sin incorporar contraseñas ni datos personales a los anexos académicos.

## 4. Segunda iteración — Productos, precios, pedidos y Almacén

**Aporte inicial:** catálogo por tipo de cliente, precios, inventario, creación y revisión de pedidos, confirmación e historial. La fuente vincula **HU-08 a HU-16** y ajustes PA-02. Las reglas actuales de reserva se completan con el flujo unificado de la sección 8.

| Mejora o grupo de pruebas | Fuente detallada | Datos útiles para el trabajo dirigido |
| --- | --- | --- |
| Administración de Productos | [Productos](pruebas-aceptacion-productos.md) | Identificación del módulo, categorías, líneas, unidades, códigos automáticos, protección de elementos relacionados e imagen de reemplazo. Casos CP-120 y siguientes según la matriz. |
| Precios por tipo | [Precios](pruebas-aceptacion-precios-por-tipo.md) | PRE-01 a PRE-10: Público, Minorista, Distribuidor y Mayorista; matriz, actualización masiva confirmada, filtros y auditoría. `PRICE-MATRIX-01` cubre persistencia; el modal requiere revisión visual. |
| Programación del pedido | [Programación](pruebas-aceptacion-programacion-pedidos.md) | CP-36 a CP-43: calendario por zona, fechas de cierre/preparación/entrega, autorización, edición antes del cierre y reprogramación a la siguiente fecha abierta. |
| Carrito persistente | [Carrito borrador](pruebas-aceptacion-carrito-borrador.md) | Casos CB: recuperación del mismo borrador, continuidad al volver al catálogo, conservación del detalle y guardado sin mensajes de borrador. Incluye evidencia funcional y móvil del 30/10/2026. |
| Confirmación y acciones del pedido | [Confirmación y WhatsApp](pruebas-aceptacion-pedidos-confirmacion-whatsapp.md) | Casos PED-WA: enlace público, confirmación interna y externa, revocación, gestión según estado, histórico, seguimiento y adaptación de la tabla. Diferenciar casos implementados de los ejecutados. |
| Existencias y Kardex | [Almacén](pruebas-aceptacion-almacen.md) | Casos CP-121 con sufijos: físico, reservado, disponible negativo, filtros, solicitudes, Kardex y PDF/Excel. Los productos con reservas siguen visibles aunque no tengan físico. La pestaña de reservas se retira de la interfaz sin eliminar la reserva interna. |
| Solicitudes de abastecimiento | [Solicitudes](pruebas-aceptacion-solicitudes-abastecimiento.md) | SA-01 a SA-19: varias solicitudes por fecha, códigos independientes, envío, devolución con motivo, corrección, reenvío y vínculo propio con Producción. Separación de solicitud para stock y ajuste técnico. |

**Evidencia de referencia:** el registro aislado de I2 del 2/11/2026 contiene **47 comprobaciones aprobadas**, incluidas concurrencia y rollback. La existencia del log se verificó al elaborar esta guía; no demuestra que cada mejora visual posterior esté incluida en esas 47 comprobaciones.

**Regla que debe describirse en el informe:** se reserva toda la demanda confirmada y `disponible = físico − reservado` puede ser negativo. La cobertura física se asigna sin duplicarla entre pedidos. Reserva total, cobertura actual, separación para preparar y descuento físico son conceptos distintos.

## 5. Tercera iteración — Producción y recepción en Almacén

**Aporte inicial:** consolidación por presentación, trazabilidad de fuentes, planificación, emisión, versiones complementarias, ejecución y cierre. La fuente vincula **HU-17 a HU-23** y ajustes PA-03.

| Mejora o grupo de pruebas | Fuente detallada | Datos útiles para el trabajo dirigido |
| --- | --- | --- |
| Requerimiento neto | [Producción neta](pruebas-aceptacion-produccion-neta.md) | Separación de faltante, solicitud comercial para stock y ajuste por batch/capacidad; recálculo e inmutabilidad de la orden emitida. Interpretar las referencias históricas a «reservado» con las distinciones del flujo vigente. |
| Trabajo en planta y recepción | [Producción en planta](pruebas-aceptacion-produccion-planta.md) | Áreas por categorías, usuarios por área, inicio por producto, entregas parciales, diferencias, recepción independiente, cancelación, cierre incompleto y aceptación con fecha ajustable. |
| Seguimiento por orden | [Seguimiento de órdenes](seguimiento-ordenes-produccion.md) | Etapas, porcentaje producido y recibido, cantidades por presentación, responsables, siguiente acción y aislamiento por áreas. |
| Solicitud como origen de orden | [Solicitudes de abastecimiento](pruebas-aceptacion-solicitudes-abastecimiento.md) | Órdenes principales y complementarias desde solicitudes, devolución para corrección y conservación de la solicitud comercial durante el ajuste técnico. |
| Reportes diarios y por orden | [Reportes de Producción](pruebas-aceptacion-reportes-produccion.md) | REP-PROD-01 a REP-PROD-19: fecha local de Bolivia, alcance de áreas, total de productos, orden por áreas, comparación solicitado/preparado, PDF, Excel y auditoría. |

Suites complementarias: [Producción–Almacén](../backend/scripts/production-plant.acceptance.mjs), [alcance por áreas](../backend/scripts/production-tracking-scope.acceptance.mjs) y [solicitudes](../backend/scripts/stock-replenishment.acceptance.mjs).

**Evidencia histórica localizada:** 27 comprobaciones de Producción, 12 de Producción–Almacén, validación de alcance por áreas y seis comprobaciones de solicitudes en los registros de la sección 9. Son suites distintas; no equivalen a una medición de productividad o mejora del negocio.

**Límite funcional:** no incluye formulación, materias primas, maquinaria, control de calidad ni predicción de demanda. Producción registra una entrega; el incremento de existencia ocurre al aceptarla Almacén.

## 6. Cuarta iteración — Preparación, distribución, vehículos y Resumen

**Aporte inicial:** preparación individual, rutas, responsables, vehículos, salida, resultado de visitas y liquidación operativa. El descuento físico y consumo de reserva se efectúan en la salida, dentro de la transacción correspondiente.

| Mejora o grupo de pruebas | Fuente detallada | Datos útiles para el trabajo dirigido |
| --- | --- | --- |
| Preparación y distribución | [Refactor operativo](pruebas-aceptacion-preparacion-distribucion-refactor.md) | Casos CP-140 y siguientes y PA-RPD: colas Preparar/Despachar, verificaciones, reapertura, traspaso, paginación, reprogramación con motivo, cancelación, pendientes por etapa y actualización de Resumen. |
| Capacidad vehicular | [Capacidad de vehículos](pruebas-aceptacion-capacidad-vehiculos.md) | CP-62, CP-63, CP-65 y CP-68: pesos por presentación, cálculo en kg, rechazo de sobrecarga y cambio de vehículo antes de salida. |
| Despacho y custodia | [Despacho de vehículos](pruebas-aceptacion-despacho-vehiculos.md) | DV-01 a DV-40: asignación de vehículo/distribuidor/zonas, entrega y devolución del vehículo, kilometraje, custodia, retornos, protección de rutas abiertas y modificación exclusiva de zonas autorizadas. |
| Entrega, fábrica y retorno | [Entrega, ventas y retornos](pruebas-aceptacion-entrega-ventas-retornos.md) | CP-156 a CP-169: entrega completa/parcial, rechazo, recepción del retorno por Almacén, entrega directa en fábrica y generación automática de venta. Cruza I4 e I6. |

**Regla vigente:** una preparación incompleta no puede confirmarse ni entregarse a Distribución. Esto no elimina la posibilidad de entrega parcial al cliente durante la distribución. La etapa pública Preparado corresponde al traspaso a Distribución, diferenciada de la verificación interna de la preparación.

**Evidencia y límites:** [Iteración 4](iteracion-4.md) documenta una suite de 46 reglas; el documento de despacho registra una regresión de 166 pruebas backend en 38 archivos y pruebas específicas de custodia/vehículos. Son registros de momentos diferentes. El ejecutor aislado actual no ofrece una opción exclusiva para I4; el flujo integrado cubre parte del recorrido, pero no reemplaza toda esa suite.

No incluye GPS ni optimización automática de rutas. La liquidación operativa de una ruta se distingue de la confirmación financiera de un cobro.

## 7. Quinta y sexta iteraciones — Seguimiento y gestión comercial

### I5. Seguimiento público y mensajería

Fuentes: [Iteración 5](iteracion-5.md), [matriz de seguimiento y mensajería](pruebas-aceptacion-seguimiento-mensajeria.md), [informe de revisión](informe-seguimiento-mensajeria.md) y [confirmación del pedido](pruebas-aceptacion-pedidos-confirmacion-whatsapp.md).

Mejoras documentadas:

- Enlaces protegidos, renovación y revocación, privacidad pública e historial independiente del enlace.
- Turno dinámico según visitas anteriores pendientes, actualización periódica y resultado propio de la entrega.
- Cola persistente e idempotencia, reintentos, conciliación después de reinicios y registro de intentos.
- Cifrado de credenciales, enmascarado de datos, respuestas sanitizadas y permisos de gestión.
- Diagnóstico explícito del canal, habilitación/deshabilitación global y selección independiente de envío por evento.
- Solicitudes de modificación o disconformidad desde el seguimiento, deduplicación y atención comercial sin alterar automáticamente inventario o documentos.

La suite I5 comprueba enlaces, permisos y protección de información. Las pruebas del adaptador, cola y configuración están en [seguimiento-mensajeria](../backend/src/modulos/seguimiento-mensajeria). La matriz contiene también verificaciones de integración pendientes en su registro histórico; no declararlas aprobadas por el solo hecho de existir pruebas unitarias. La aceptación aislada del flujo no envía mensajes reales ni acredita recepción efectiva en WhatsApp.

### I6. Ventas, cobros y cuentas por cobrar

Fuentes: [Iteración 6](iteracion-6.md) y [entrega, retorno, venta y cobranza](pruebas-aceptacion-entrega-ventas-retornos.md).

Mejoras documentadas:

- Emisión automática y atómica de la venta al registrar una entrega completa o parcial, incluida la entrega en fábrica.
- Cantidades efectivamente entregadas y precios históricos del pedido; correlativos Cod-Venta y Cod-Cobro.
- Comprobante interno, vencimiento por condición comercial y bloqueo de nueva venta al contado con deuda pendiente.
- Cobros registrados y confirmados, abonos a la nota más antigua o selección de notas completas, bloqueos y actualización transaccional de saldos.
- Anulaciones mediante contramovimientos; conservación de historial y publicación posterior al commit del evento de cobro.
- Clientes por cobrar, cartera y antigüedad, estado de cuenta, paginación de servidor y exportaciones auditadas.
- PDF individual de cobranza y formatos compartidos de ventas, cuentas por cobrar y trazabilidad.

La suite [iteration-six.acceptance.mjs](../backend/scripts/iteration-six.acceptance.mjs) cubre el circuito comercial. Las pruebas complementarias están en [ventas-cobranzas](../backend/src/modulos/ventas-cobranzas). Su existencia no acredita una nueva ejecución de aceptación. No existe una opción `iteration6` en el ejecutor aislado actual.

El alcance excluye facturación tributaria/electrónica, impuestos, pasarela de pagos, conciliación bancaria, cuentas por pagar, contabilidad general, anticipos y multimoneda. Los comprobantes son documentos internos.

## 8. Integración y mejoras transversales

### 8.1 Flujo unificado de pedidos

La [definición inicial](flujo-pedido-seguimiento-definicion.md) registra la propuesta; la [implementación](implementacion-flujo-unificado-pedidos.md) y las [pruebas ejecutadas](pruebas-aceptacion-flujo-unificado-pedidos.md) describen el comportamiento incorporado. No trasladar pendientes de la definición inicial al estado final sin contrastarlos.

La suite [order-workflow.acceptance.mjs](../backend/scripts/order-workflow.acceptance.mjs) reúne **WF-01 a WF-22**: reserva completa, prioridad por creación, cobertura sin duplicación, protección de cantidades separadas, preparación completa, traspaso, asignación, turnos, historial, renovación de enlace, solicitudes de cambio y preferencias de notificación. Su registro aislado del 2/11/2026 contiene 22 comprobaciones aprobadas.

La reserva global puede ser negativa en términos de disponibilidad, pero la cobertura física no se duplica. Los snapshots históricos utilizados por Producción no se sobrescriben con la cobertura dinámica. Este cambio integra I2, I3, I4 e I5 y debe presentarse como una mejora transversal, evitando contabilizarlo cuatro veces.

### 8.2 Evolución de la arquitectura y calidad

Fuente: [Organización del código](arquitectura-organizacion-codigo.md). Las etapas técnicas siguientes son diferentes de las seis iteraciones funcionales:

| Etapa técnica | Mejora documentada |
| --- | --- |
| 1 | Limpieza de símbolos, contrato común de confirmación y extracción del snapshot comercial. |
| 2 | Sustitución de la cadena numerada de Pedidos por fachada y servicios compuestos. |
| 3 | Puerto de lectura de Pedidos y consultas TypeORM en infraestructura. |
| 4 | Puertos de escritura de borradores, bloqueos y preservación de transacciones. |
| 5 | Adaptadores de envío, devolución, reprogramación y cancelación. |
| 6 | Validación mediante contratos y sesiones transaccionales; persistencia de enlaces separada. |
| 7 | Contratos de programación, auditoría, seguimiento, mensajería y URL pública. |
| 8 | Ejecutor de aceptación con PostgreSQL descartable, logs y comprobaciones reales de rollback/concurrencia. |
| 9 | Sustitución de la cadena numerada de Producción por servicios, puertos y adaptadores. |
| 10 | Contratos de entrada propios, estados y cálculos de dominio de Producción. |
| 11 | Modelos de lectura, actor propio, errores de negocio, composición externa y pruebas de límites de capas. |
| 12 | Revisión de imports y recursos; eliminación documentada de cuatro archivos sin consumidores. |

El cierre arquitectónico corresponde al núcleo operativo de Producción, no a todos los módulos. Pedidos conserva algunas dependencias de DTO, entidades y NestJS; otros módulos y el shell frontend mantienen herencia numerada. No describir el sistema completo como una migración terminada a capas independientes.

Controles disponibles: límite de 300 líneas, compilación estricta, revisión de tipos incluyendo tests y pruebas automatizadas. Las convenciones se formalizan en [AGENTS.md](../AGENTS.md) y las [seis skills ICAR](../.agents/skills). La revisión estructural realizada en esta conversación encontró 517 archivos dentro del límite y 19 pruebas seleccionadas aprobadas; estas últimas son pruebas de arquitectura/composición, no una nueva aceptación integral.

### 8.3 Reportes y continuidad visual

Fuente vigente: [Formatos reutilizables](formato-reportes.md). Se centralizan tema, PDF carta, Excel y ticket térmico de 80 mm en [generadores compartidos](../backend/src/compartido/reportes). Los modelos y variantes de cada módulo se conservan.

El perfil carta predeterminado actual es **ink-saving**: fondo blanco, texto negro, líneas finas y marca tipográfica ICAR. La alternativa `corporate` es explícita; Excel y el ticket conservan sus formatos. Este estado sustituye las descripciones históricas que exigen siempre logo fotográfico y colores en PDF carta.

Las muestras se generan con [report-previews.mjs](../backend/scripts/report-previews.mjs) y [report-ink-saving-previews.mjs](../backend/scripts/report-ink-saving-previews.mjs), después de compilar. Salidas: `output/pdf/` y `output/pdf/propuesta-carta/`. Son muestras de diseño con datos ficticios; no equivalen a aceptación de consultas, permisos o impresión física.

## 9. Ubicación de registros y repetición de pruebas

### 9.1 Logs históricos localizados

Los siguientes archivos existen en el entorno revisado. Se leyó su resultado; no se repitió su ejecución. Los seis primeros se relacionan con las ejecuciones del 2/11/2026 documentadas en arquitectura. Los logs son artefactos locales y pueden no acompañar una copia del repositorio.

| Suite | Resultado registrado | Evidencia local |
| --- | --- | --- |
| I2 — Pedidos e inventario | 47 comprobaciones superadas | [orders.log](../output/acceptance/icar-acceptance-1793623534227-47389/orders.log) |
| I3 — Producción | 27 comprobaciones superadas | [production.log](../output/acceptance/icar-acceptance-1793626727777-66247/production.log) |
| Producción–Almacén | 12 pruebas superadas | [production-plant.log](../output/acceptance/icar-acceptance-1793626727140-66234/production-plant.log) |
| Alcance por áreas | PASS: restricciones de listado, detalle, porcentajes y entregas | [production-scope.log](../output/acceptance/icar-acceptance-1793626781501-66566/production-scope.log) |
| Solicitudes de abastecimiento | Seis comprobaciones marcadas como satisfactorias | [stock-requests.log](../output/acceptance/icar-acceptance-1793626783363-66583/stock-requests.log) |
| Flujo unificado | 22 comprobaciones aprobadas | [workflow.log](../output/acceptance/icar-acceptance-1793626834723-67507/workflow.log) |
| Recuperación administrativa | Nueve comprobaciones aprobadas | [admin-recovery.log](../output/acceptance/icar-acceptance-1793628229960-72717/admin-recovery.log) |

En cada carpeta de ejecución pueden encontrarse también `backend.log` y `database.log` para diagnóstico. Conservar los registros necesarios en el anexo de evidencias, revisando que no contengan datos sensibles. Un log de ejecución fallida no debe citarse como evidencia de aprobación por compartir nombre de suite.

### 9.2 Ejecutor aislado disponible

Fuente: [orders-isolated.acceptance.mjs](../backend/scripts/orders-isolated.acceptance.mjs). Requiere Docker e imágenes compatibles, compila las fuentes actuales, crea red y PostgreSQL temporales sin publicar puertos, desactiva el trabajador de mensajería y guarda resultados en `output/acceptance/<identificador>/`. Admite **una suite por ejecución**.

```bash
npm --prefix backend run test:acceptance:isolated -- orders
```

Sustituir únicamente el último argumento por una de las opciones admitidas:

| Opción | Script ejecutado | Cobertura |
| --- | --- | --- |
| `orders` | `iteration-two.acceptance.mjs` | I2 |
| `workflow` | `order-workflow.acceptance.mjs` | Integración I2–I5 |
| `admin-recovery` | `recover-admin.acceptance.mjs` | Recuperación administrativa |
| `production` | `iteration-three.acceptance.mjs` | I3 |
| `production-plant` | `production-plant.acceptance.mjs` | Producción–Almacén |
| `production-scope` | `production-tracking-scope.acceptance.mjs` | Alcance por áreas |
| `stock-requests` | `stock-replenishment.acceptance.mjs` | Solicitudes Almacén–Producción |

Las suites I1, I4, I5 e I6 existen, pero **no están registradas como opciones de este ejecutor**. Para repetirlas se debe preparar y comprobar un entorno descartable específico o ampliar el ejecutor en una tarea técnica posterior. Los comandos históricos `docker compose exec ...` no garantizan aislamiento y no deben copiarse sobre una base operativa.

### 9.3 Comprobaciones técnicas complementarias

| Comando desde la raíz | Qué acredita |
| --- | --- |
| `node scripts/verificar-tamano-archivos.mjs` | Tamaño de fuentes; no separación semántica de responsabilidades. |
| `npm --prefix backend run calidad` | Tamaño, build, typecheck, Vitest y pruebas del ejecutor de recuperación; no aceptación HTTP integral. |
| `npm --prefix frontend run calidad` | Tamaño y build; no aceptación visual ni interacción. |
| `npm --prefix backend test -- src/modulos/produccion/production-architecture.spec.ts` | Restricciones estáticas de dependencias de las capas internas de Producción. |

Los comandos vigentes están en [package.json backend](../backend/package.json) y [package.json frontend](../frontend/package.json). Las versiones se obtienen de sus manifiestos y locks; [Stack tecnológico](stack-tecnologico.md) aporta contexto, pero una versión base documental no sustituye a la instalada.

## 10. Diferencias históricas que deben resolverse al redactar

| Fuente o tema | Diferencia encontrada | Tratamiento recomendado |
| --- | --- | --- |
| Consolidado de aceptación | Encabezado: 167 comprobaciones; tabla de suites: 156. | No publicar un total global hasta conciliar la ejecución, fecha y conjunto de casos. Citar resultados por suite. |
| I2 y Producción neta | Algunos párrafos conservan el lenguaje de reserva parcial según físico. | Explicar reserva total, cobertura física y snapshots históricos conforme al flujo unificado. |
| Carrito y notificaciones de borrador | Documentos iniciales describen mensaje al crear borrador; la mejora de continuidad conserva borradores silenciosos. | Para el carrito actual, usar la fuente específica de continuidad y sus pruebas; distinguir la política de eventos y los escenarios históricos. |
| Preparación | Casos antiguos aceptan cantidades reducidas por falta de stock. | La integración vigente exige preparación completa; entrega parcial al cliente es otro momento del proceso. |
| Áreas de Producción | Se conservan referencias históricas a alcance por líneas. | Usar la restricción actual por áreas y su suite específica. |
| Seguimiento | La definición inicial enumera pendientes luego implementados. | Citar implementación y matriz ejecutada para afirmar disponibilidad de turno, historial y refresco. |
| Rutas de código | Hay comandos históricos con `src/modules/tracking`. | Usar la ubicación actual `backend/src/modulos/seguimiento-mensajeria/`. |
| Reportes carta | Algunas matrices exigen colores/logotipo; el formato actual predeterminado es blanco y negro. | Describir `ink-saving` y conservar la revisión del formato anterior como histórica. |
| Recuentos de pruebas | Los documentos muestran cifras de distintas regresiones y fechas. | No sumarlas ni presentarlas como el número actual de pruebas. |
| Arquitectura | Hay pendientes cerrados en etapas posteriores y otros que siguen fuera de Producción. | Usar el estado final por módulo, sin afirmar que toda la migración está terminada. |

Esta guía conserva las fuentes originales y señala sus diferencias; no reemplaza sus resultados ni corrige retroactivamente actas de aceptación.

## 11. Uso sugerido en el documento de trabajo dirigido

Para cada iteración, desarrollar: necesidad atendida, historias o requisitos, implementación, reglas y permisos, mejoras posteriores, método de prueba, resultados observados y limitaciones. Colocar las matrices extensas y registros en anexos, manteniendo sus códigos originales y su suite de origen.

| Campo de ficha de evidencia | Información que debe registrarse |
| --- | --- |
| Identificador | Iteración/suite y caso original; evitar códigos aislados ambiguos. |
| Requisito | Historia de usuario o necesidad funcional vinculada. |
| Versión | Fecha y commit de la ejecución, si están disponibles; indicar «no registrado» cuando falten. |
| Entorno | Tipo de prueba, base descartable, versiones pertinentes y estado del proveedor externo. |
| Precondiciones y acción | Datos ficticios, rol, estado inicial y pasos reproducibles. |
| Resultado esperado | Regla definida antes de ejecutar. |
| Resultado obtenido | Respuesta, persistencia, cambio visible o rechazo observado. |
| Evidencia | Documento, script, log y captura/PDF si corresponde. |
| Estado y límite | Aprobado, fallido, pendiente o implementado sin ejecución; alcance real de lo comprobado. |

Ejemplo de redacción sustentada: «La suite aislada del flujo unificado registró 22 comprobaciones aprobadas sobre PostgreSQL descartable. Se verificaron cobertura, preparación, reparto, historial y preferencias de notificación. El trabajador de mensajería permaneció desactivado; por tanto, el resultado no acredita recepción efectiva de mensajes en WhatsApp». Citar la [matriz del flujo](pruebas-aceptacion-flujo-unificado-pedidos.md) y el [log correspondiente](../output/acceptance/icar-acceptance-1793626834723-67507/workflow.log).

Las mejoras descritas son aportes funcionales o técnicos. No permiten afirmar reducción de tiempos, aumento de ventas, satisfacción del usuario o porcentajes de eficiencia sin una medición adicional. La revisión de esta guía comprobó referencias y existencia de scripts/logs; no certificó nuevamente cada función ni la aceptación de los usuarios finales.
