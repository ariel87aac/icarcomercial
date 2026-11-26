# Informe de fragmentos de código ICAR

Se localizaron los 18 espacios solicitados sobre HEAD `fbad7a8`: 13 se registran como Encontrado y 5 como Encontrado con diferencias. No hay espacios No encontrado. Las diferencias describen el alcance real o la terminología vigente; no se modificó el sistema para hacer coincidir la tesis.

## Tabla de procedencia

Cuando hay varias fuentes, A, B y C mantienen el mismo orden en las columnas. Los rangos se refieren al archivo original; las marcas de omisión no tienen número de línea de origen. El commit de HEAD de todas las filas es `fbad7a8`.

| ID | Archivo | Líneas | Commit del archivo | Prueba relacionada | Estado |
|---|---|---|---|---|---|
| [I1-BE-01](I1-BE-01.md) | A: `backend/src/compartido/guardias/permissions.guard.ts`<br>B: `backend/src/modulos/clientes/customers.01-findAll.ts` | A: 17–25, 36–37<br>B: 58–72 | A: `6e3ca61`<br>B: `d0e29b0` | [I1-E03](../I1/E03-iteration-one/resumen.md): `backend/scripts/iteration-one.acceptance.mjs`, CP-05 (alcance propio) y CP-06 (403 por permiso) | Encontrado |
| [I1-BE-02](I1-BE-02.md) | `backend/src/modulos/clientes/customers.04-updateAccount.ts` | 135–143, 146–158, 164–171, 182 | `d0e29b0` | [I1-E02](../I1/E02-domicilios/resumen.md): `backend/src/modulos/clientes/customer-address.service.spec.ts`, prueba «al inactivar el predeterminado promueve el domicilio activo más antiguo» (líneas 57–68) | Encontrado |
| [I1-FE-01](I1-FE-01.md) | `frontend/src/app/aplicacion.component.html` | 85–99 | `04d9f76` | Ninguna localizada que ejecute esta plantilla. Referencia manual: `docs/pruebas-aceptacion-menu-configuraciones.md`; I1-E03/CP-06 acredita la API, no la navegación Angular. | Encontrado |
| [I2-BE-01](I2-BE-01.md) | `backend/src/modulos/pedidos/infraestructura/typeorm-confirm-order.transaction.ts` | 28, 85–95, 102–107, 109–110, 123–127, 131–132, 157 | `d0e29b0` | [I2-E01](../I2/E01-orders/resumen.md): `backend/scripts/iteration-two.acceptance.mjs`, CP-25, CP-26, CP-27 y CP-28 (reserva, déficit, concurrencia y rollback) | Encontrado |
| [I2-BE-02](I2-BE-02.md) | A: `backend/src/modulos/produccion/infraestructura/production-stock-requests.writer.ts`<br>B: `backend/src/modulos/almacen/stock-replenishment-request.02-save.ts` | A: 15–16, 23–35, 41, 55–56<br>B: 94–95, 104–106, 137–141, 151 | A: `d0e29b0`<br>B: `d0e29b0` | [I3-E04](../I3/E04-stock-requests/resumen.md): `backend/scripts/stock-replenishment.acceptance.mjs`, líneas 128–137 (devolución, motivo, corrección y reenvío; sin identificador CP individual) | Encontrado |
| [I2-FE-01](I2-FE-01.md) | `frontend/src/app/modulos/productos/presentacion/paginas/catalogo/commercial-catalog.02-useNextAvailableDate.ts` | 35–65, 71–72 | `d0e29b0` | Ninguna localizada que ejecute el componente Angular. Relación de backend: [I2-E02](../I2/E02-unitarias/resumen.md): `backend/src/modulos/pedidos/orders-composition.spec.ts`, prueba «reutiliza el borrador del cliente mediante el caso de uso de actualización» (línea 118) | Encontrado |
| [I3-BE-01](I3-BE-01.md) | A: `backend/src/modulos/produccion/infraestructura/production-draft-builder.ts`<br>B: `backend/src/modulos/produccion/infraestructura/emit-production.writer.ts`<br>C: `backend/src/modulos/produccion/dominio/production-lifecycle.rules.ts` | A: 84–88, 98–105<br>B: 26–27, 35–37, 46–49, 64–65<br>C: 96–100 | A: `d0e29b0`<br>B: `d0e29b0`<br>C: `d0e29b0` | [I3-E01](../I3/E01-production/resumen.md): `backend/scripts/iteration-three.acceptance.mjs`, CP-122, CP-123, CP-124 y CP-41; [I3-E04](../I3/E04-stock-requests/resumen.md): separación entre stock solicitado y ajuste técnico, líneas 143–168 del script | Encontrado con diferencias |
| [I3-BE-02](I3-BE-02.md) | `backend/src/modulos/produccion/infraestructura/receive-production.writer.ts` | 25–26, 38–41, 56–66, 73–80, 106–107 | `d0e29b0` | [I3-E02](../I3/E02-production-plant/resumen.md): `backend/scripts/production-plant.acceptance.mjs`, CP-P05 y CP-P06 (entrega sin aumento previo y recepción de tramos) | Encontrado |
| [I3-FE-01](I3-FE-01.md) | `frontend/src/app/modulos/produccion/presentacion/paginas/planta/production-tracking.component.html` | 46–64, 88 | `d0e29b0` | Ninguna localizada que ejecute la plantilla. Relación de API: [I3-E03](../I3/E03-production-scope/resumen.md): `backend/scripts/production-tracking-scope.acceptance.mjs`, líneas 141–162: porcentajes y detalle limitados a las áreas autorizadas | Encontrado con diferencias |
| [I4-BE-01](I4-BE-01.md) | `backend/src/modulos/preparacion/preparation.02-create.ts` | 143–177 | `d0e29b0` | [I4-E01-R2](../revisiones/vehicle-dispatch-2026-11-22/R2/I4-E01/resumen.md): `backend/scripts/iteration-four.acceptance.mjs` modificado antes de esta tarea, CP-61 y CP-143; [TR-WF-R2](../revisiones/vehicle-dispatch-2026-11-22/R2/TR-WF/resumen.md): `backend/scripts/order-workflow.acceptance.mjs`, WF-04 (líneas 123–125): rechazo de la confirmación incompleta | Encontrado |
| [I4-BE-02](I4-BE-02.md) | `backend/src/modulos/distribucion/distribution.04-departure.ts` | 21–23, 39–59, 74, 78–82, 85 | `2ba7b6e` | [I4-E01-R2](../revisiones/vehicle-dispatch-2026-11-22/R2/I4-E01/resumen.md): `backend/scripts/iteration-four.acceptance.mjs` modificado antes de esta tarea, CP-70 y CP-79 (salida y concurrencia). | Encontrado |
| [I4-FE-01](I4-FE-01.md) | `frontend/src/app/modulos/distribucion/presentacion/paginas/gestion/distribution.01-preparationDetails.ts` | 174–181, 220–237, 251–257 | `2ba7b6e` | Ninguna localizada que ejecute el componente Angular. Relación de API: [I4-E01-R2](../revisiones/vehicle-dispatch-2026-11-22/R2/I4-E01/resumen.md): `backend/scripts/iteration-four.acceptance.mjs` modificado antes de esta tarea, CP-149, CP-61 y CP-150; TR-WF-R2/WF-06 comprueba el traspaso. | Encontrado con diferencias |
| [I5-BE-01](I5-BE-01.md) | A: `backend/src/modulos/seguimiento-mensajeria/tracking.01-generate.ts`<br>B: `backend/src/modulos/seguimiento-mensajeria/tracking.02-captureOrder.ts` | A: 62–68, 71, 88–99<br>B: 194–196 | A: `d0e29b0`<br>B: `d0e29b0` | [I5-E01](../I5/E01-iteration-five/resumen.md): `backend/scripts/iteration-five.acceptance.mjs`, CP-83 y CP-87 (token inválido y enlace revocado). No se localizó en esa suite una aserción dedicada al vencimiento. | Encontrado |
| [I5-BE-02](I5-BE-02.md) | A: `backend/src/modulos/seguimiento-mensajeria/notification.02-testChannel.ts`<br>B: `backend/src/modulos/seguimiento-mensajeria/notification.05-ensureSystemTemplate.ts` | A: 82–87, 113, 116–120, 151<br>B: 238–240, 250–256 | A: `d0e29b0`<br>B: `d0e29b0` | [I5-E02](../I5/E02-unitarias/resumen.md): `backend/src/modulos/seguimiento-mensajeria/notification-queue.spec.ts`, prueba de fallo y reintento (líneas 93–119). No se localizó una prueba unitaria específica de enqueueWithTemplate y su deduplicación | Encontrado con diferencias |
| [I5-FE-01](I5-FE-01.md) | `frontend/src/app/modulos/seguimiento-mensajeria/presentacion/paginas/seguimiento-publico/public-tracking.component.ts` | 14–38 | `6e3ca61` | Ninguna localizada que ejecute la plantilla Angular. Relación de API: [I5-E01](../I5/E01-iteration-five/resumen.md): `backend/scripts/iteration-five.acceptance.mjs`, CP-84 (campos públicos autorizados). | Encontrado |
| [I6-BE-01](I6-BE-01.md) | A: `backend/src/modulos/distribucion/distribution.06-registerVisit.ts`<br>B: `backend/src/modulos/ventas-cobranzas/sale.service.ts` | A: 30–31, 83–85, 97, 101<br>B: 138–143, 148–152, 164, 166–171, 177–178 | A: `2ba7b6e`<br>B: `3d92b97` | [I4-E01-R2](../revisiones/vehicle-dispatch-2026-11-22/R2/I4-E01/resumen.md): `backend/scripts/iteration-four.acceptance.mjs` modificado antes de esta tarea, CP-156 y CP-158 (venta automática completa y parcial); [I6-E01](../I6/E01-iteration-six/resumen.md): `backend/scripts/iteration-six.acceptance.mjs`, CP-109 y CP-170 (venta y correlativo). | Encontrado |
| [I6-BE-02](I6-BE-02.md) | `backend/src/modulos/ventas-cobranzas/payment.service.ts` | 198–200, 204–207, 209–217, 219–220, 223, 225–228, 235–239 | `6e3ca61` | [I6-E01](../I6/E01-iteration-six/resumen.md): `backend/scripts/iteration-six.acceptance.mjs`, CP-113 (saldos y estado), CP-114 (cuenta corriente) y CP-119 (evento idempotente). La suite no equivale a una prueba con fallo forzado del publicador después del commit. | Encontrado |
| [I6-FE-01](I6-FE-01.md) | `frontend/src/app/modulos/ventas-cobranzas/presentacion/paginas/gestion/commercial.component.ts` | 123–125, 127, 149–157 | `3d92b97` | Ninguna localizada que ejecute el componente Angular. Relación de backend: [I6-E01](../I6/E01-iteration-six/resumen.md): `backend/scripts/iteration-six.acceptance.mjs`, CP-174 y CP-175 (notas con saldo y distribución del abono). | Encontrado con diferencias |

## Diferencias que requieren ajuste editorial

### I3-BE-01 — Requerimiento neto y emisión de la orden de producción

La inmutabilidad se refiere al plan emitido y a su recálculo, no a todos los datos de la orden: se siguen registrando avances, entregas y recepciones. El faltante ya llega calculado al constructor del plan; este recorte muestra su separación y su suma con stock y ajuste técnico.

`backend/src/modulos/produccion/infraestructura/production-plan.writer.ts`, línea 40, invoca assertPlanEditable; su regla está en `dominio/production-lifecycle.rules.ts`, líneas 81–88. Las reglas de avance del mismo archivo (líneas 15–22) admiten órdenes emitidas o en proceso.

### I3-FE-01 — Seguimiento de órdenes filtrado por área

El filtro por áreas del usuario está en el backend, no en la plantilla. Un usuario puede tener varias áreas autorizadas; el frontend representa la respuesta filtrada y permite buscar por código, fecha y estado.

`backend/src/modulos/produccion/infraestructura/production-query-filters.ts`, líneas 46–65, aplica el alcance. `production-tracking.01-ngOnInit.ts`, líneas 46–76, consulta la API y carga orders; la plantilla declara los filtros locales en sus líneas 8–22.

### I4-FE-01 — Colas Preparar y Despachar

La pantalla vigente usa los rótulos «Preparar» y «Entregar a Distribución», no «Despachar» para la segunda cola. La confirmación y el traspaso son acciones separadas; handoffPreparation delega la validación final al backend.

`frontend/src/app/modulos/distribucion/presentacion/paginas/gestion/distribution.component.html`, líneas 66, 85–93 y 158, muestra los rótulos, la acción Entregar y el botón condicionado por canSubmitPreparation.

### I5-BE-02 — Cola de notificaciones: idempotencia y reintentos

La clave no siempre usa versión: eventKey puede sustituirla y NEXT_DELIVERY usa el sufijo threshold. Los fallos definitivos o que superan el máximo pasan a FAILED; el recorte no demuestra recepción real de WhatsApp.

`backend/src/modulos/seguimiento-mensajeria/entidades/notification.entity.ts`, línea 28, impone unicidad de idempotencyKey; notification.02-testChannel.ts, líneas 144–149, recupera un duplicado ante una carrera de inserción. notification.03-processNext.ts, línea 44, entrega la clasificación recoverable del adaptador a finishFailure.

### I6-FE-01 — Registro y aplicación de un cobro

No hay una comparación explícita entre suma aplicada e importe en el frontend: para notas seleccionadas el importe se deriva de sus saldos y para el modo automático se presenta una distribución previa. La igualdad exacta en centavos se valida en payment.service.ts al registrar y confirmar el cobro.

`backend/src/modulos/ventas-cobranzas/payment.service.ts`, líneas 142–149, distribuye el abono; líneas 161–167, valida la suma y los saldos; líneas 204–207, vuelve a comprobar la suma al confirmar.

## Alcance y matices de las demás evidencias

- **I1-BE-01:** Coincide. La comprobación de permisos y la de pertenencia son controles separados; la primera usa los permisos efectivos de la sesión y no vuelve a consultar los roles en cada endpoint.
- **I1-BE-02:** Coincide. El nombre real del campo es isPrimary; si no queda ningún domicilio activo, no se elige sustituto. La auditoría se escribe después de la transacción del domicilio, como se aprecia en el recorte.
- **I1-FE-01:** Coincide con la alternativa de ocultar opciones del menú prevista en las instrucciones. No se presenta como un guard de rutas ni como una redirección.
- **I2-BE-01:** Coincide. reserved es la cobertura física calculada para el detalle, mientras que InventoryReservation.quantity y el incremento de stock.reservedQuantity comprometen toda la demanda; la disponibilidad global puede ser negativa.
- **I2-BE-02:** Coincide. El reenvío reutiliza send: no existe una operación separada llamada resend. La evidencia relacionada pertenece a I3-E04 en la campaña, aunque este espacio editorial corresponde a I2.
- **I3-BE-02:** Coincide. El aumento mostrado corresponde a la aceptación de Almacén; la declaración previa de Producción se contrasta con el writer de entregas y CP-P05.
- **I4-BE-01:** Coincide. Una observación de diferencia no habilita confirmar una preparación incompleta; las entregas parciales al cliente son otra operación.
- **I4-BE-02:** Coincide. La salida consume una reserva existente; no autoriza sustituir el vehículo de una ruta en custodia. Los movimientos de inventario, historial y auditoría existen en los segmentos recortados.
- **I5-BE-01:** Coincide. Se admite también legacyTokenHash como alias del mismo enlace activo; la revocación se controla por status y no mediante una comprobación separada de revokedAt.
- **I5-FE-01:** Coincide respecto de los campos comerciales estructurados: la proyección pública omite precios, saldos e identidad de otros clientes. La página también muestra mensajes y respuestas de solicitudes de cambio, que son texto libre; no se afirma que esos textos nunca puedan contener información introducida por una persona.
- **I6-BE-01:** Coincide. El correlativo mostrado alimenta number; el identificador visible code numérico también existe en la entidad, pero no se confunde con ese número formateado. Las secuencias pueden dejar saltos tras un rollback, por lo que la atomicidad no implica numeración sin huecos.
- **I6-BE-02:** Coincide como solicitud de publicación posterior al commit, no como garantía de envío inmediato. El evento queda persistido en el outbox y los errores de processById se capturan; además, una excepción de auditoría previa impediría ese intento inmediato.

En I4, la revisión R2 de las evidencias conserva 47 comprobaciones aprobadas y reemplaza la expectativa de sustituir el vehículo de una ruta en custodia. CP-68 exige conservar ese vehículo y hacer la reasignación mediante cancelación auditada y un nuevo despacho. Esta extracción no reproduce la expectativa histórica ni trata el intento inicial fallido como aprobación; se cita [I4-E01-R2](../revisiones/vehicle-dispatch-2026-11-22/R2/I4-E01/resumen.md).

Las pruebas CP-70/CP-79 se relacionan con la salida; CP-156/CP-158 con la venta automática. En I6, CP-119 comprueba la persistencia del evento idempotente, no un envío real por WhatsApp ni una prueba con caída forzada del publicador. En I5, la prueba de reintento usa un adaptador simulado; el envío real no forma parte de la evidencia.

## Archivos con cambios sin commit

No se utilizó ningún archivo de aplicación modificado sin commit para copiar código. Los 18 fragmentos proceden de archivos limpios y se contrastaron con HEAD.

Cambios presentes antes de iniciar y preservados:

- `backend/scripts/iteration-four.acceptance.mjs`: citado como prueba de la revisión R2; no se extrajo código de este script.
- `backend/scripts/order-workflow.acceptance.mjs`: citado como prueba transversal de la revisión R2; no se extrajo código de este script.
- `evidencias-td/` e `instrucciones-agente-fragmentos-codigo-ICAR.md`: ya estaban sin seguimiento.

El hash y el diff de las suites de R2 están en [version-probada.json](../revisiones/vehicle-dispatch-2026-11-22/R2/version-probada.json) y [cambios.patch](../revisiones/vehicle-dispatch-2026-11-22/R2/cambios.patch). La comparación antes/después se realiza respecto del reconocimiento inicial; no se afirma que el árbol de trabajo completo esté limpio. No se hizo commit ni push.

## Preguntas para el autor

Estas preguntas quedan para la edición de la tesis y no impiden utilizar los archivos entregados.

1. ¿Se ajustará I4-FE-01 a «Colas Preparar y Entregar a Distribución», conservando la distinción entre confirmar y traspasar?
2. ¿Se precisará en I3-BE-01 que queda inmutable el plan emitido, mientras los avances y recepciones siguen cambiando?
3. ¿Se describirá I3-FE-01 como presentación de órdenes cuyo alcance por una o varias áreas se resuelve en el backend?
4. ¿Se explicará en I5-BE-02 que la clave puede usar versión, clave de evento o el umbral de próxima entrega?
5. ¿Se distinguirá en I6-FE-01 la derivación y previsualización del importe en el frontend de la validación exacta de aplicaciones en el backend?
6. ¿Qué ancho y tamaño de letra tendrá el bloque de código en la tesis? Algunas líneas originales son extensas; se conservan literalmente y se debe comprobar su maquetación al incorporarlas al documento.

## Verificación final

El resultado detallado se registra en [verificacion.json](verificacion.json). Se comprueban identidad literal, 15–35 líneas por ID, procedencia confirmada, coherencia entre fichas y consolidado, enlaces y preservación de archivos externos. Se realiza una revisión del contenido para que las descripciones nombren funciones o clases visibles en los bloques y no atribuyan pruebas de backend al frontend.

No se ejecutaron compilación, pruebas unitarias ni aceptación: el alcance fue documental. No se revisó un Word/PDF maquetado ni se declara equivalencia visual con la tesis final.

Comprobación realizada: `2026-11-23T02:04:17.005113-04:00` (America/La_Paz).

- [x] 18 fragmentos; 25 bloques procedentes de 25 archivos confirmados.
- [x] Copia literal verificada contra las líneas originales y contra HEAD; todos los cortes internos están marcados.
- [x] Entre 15 y 35 líneas totales por ID.
- [x] Sin secretos detectados en los extractos tras revisión de patrones y lectura de su contenido.
- [x] Mismos bloques y descripciones en fichas y consolidado; numeración 3.1–3.18 y apartados 3.2.4–3.7.4 comprobados.
- [x] 86 enlaces locales resueltos y `git diff --check` aprobado.
- [x] 1410 archivos previos preservados mediante comparación SHA-256; ningún archivo nuevo o modificado fuera de `evidencias-td/fragmentos/`.
- [x] Descripciones revisadas: nombran funciones, métodos o clases visibles en los bloques.

La condición de Git se cumple respecto del estado inicial documentado: los dos scripts ya modificados y la carpeta de evidencias previa siguen presentes.
