# Casos pendientes de I4

Lista actualizada con I4-E01-R2 y TR-WF-R2. Las acciones y expectativas se conservan literalmente. Se debe recrear un entorno descartable; no se usará la instancia operativa ni se enviará WhatsApp real.

## CP-62 — Diseñado

- [ ] Ejecutar y conservar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; usuario ajeno para controles de acceso.
- Datos: Pedido confirmado, preparación, vehículo con despacho activo y rutas sintéticos; usar vehicleDispatchId.
- Acción original: Vehículo inactivo — Acción: Asignar un vehículo deshabilitado.
- Resultado esperado original: Rechaza la asignación.
- Motivo pendiente: El CP-62 del script prueba capacidad obligatoria, no rechazo de vehículo inactivo.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-63 — Diseñado

- [ ] Ejecutar y conservar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; usuario ajeno para controles de acceso.
- Datos: Pedido confirmado, preparación, vehículo con despacho activo y rutas sintéticos; usar vehicleDispatchId.
- Acción original: Pedido no preparado — Acción: Agregar a ruta un pedido sin preparación confirmada.
- Resultado esperado original: Rechaza la operación.
- Motivo pendiente: El CP-63 histórico prueba exceso de capacidad. No se localizó una aserción equivalente a agregar un pedido sin preparación confirmada.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-65 — Diseñado

- [ ] Ejecutar y conservar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; usuario ajeno para controles de acceso.
- Datos: Pedido confirmado, preparación, vehículo con despacho activo y rutas sintéticos; usar vehicleDispatchId.
- Acción original: Coordenadas ausentes — Acción: Planificar con un domicilio sin coordenadas.
- Resultado esperado original: Identifica el pedido e impide planificar hasta corregirlo o excluirlo.
- Motivo pendiente: El CP-65 histórico prueba capacidad; no se localizó el escenario sin coordenadas.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-66 — Diseñado

- [ ] Ejecutar y conservar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; usuario ajeno para controles de acceso.
- Datos: Pedido confirmado, preparación, vehículo con despacho activo y rutas sintéticos; usar vehicleDispatchId.
- Acción original: Mapa — Acción: Abrir una ruta con coordenadas válidas.
- Resultado esperado original: Muestra todos los puntos sin alterar datos guardados.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. El script comprueba coordenadas, pero no renderiza ni inspecciona visualmente los puntos del mapa. Fuente vigente: I4-E01-R2; la ejecución inicial fallida permanece conservada.
- Evidencia relacionada: I4-E01-R2.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-67 — Diseñado

- [ ] Ejecutar y conservar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; usuario ajeno para controles de acceso.
- Datos: Pedido confirmado, preparación, vehículo con despacho activo y rutas sintéticos; usar vehicleDispatchId.
- Acción original: Secuencia duplicada — Acción: Asignar la misma posición a dos entregas.
- Resultado esperado original: Rechaza la secuencia y señala el conflicto.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. El script guarda posiciones únicas; falta el intento negativo con posición duplicada. Fuente vigente: I4-E01-R2; la ejecución inicial fallida permanece conservada.
- Evidencia relacionada: I4-E01-R2.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-68 — Diseñado

- [ ] Ejecutar y conservar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; usuario ajeno para controles de acceso.
- Datos: Pedido confirmado, preparación, vehículo con despacho activo y rutas sintéticos; usar vehicleDispatchId.
- Acción original: Secuencia incompleta — Acción: Omitir una posición intermedia.
- Resultado esperado original: No permite cambiar la ruta a Planificada.
- Motivo pendiente: El CP-68 de la suite ahora protege la asignación del despacho y valida reasignación; no ensaya una secuencia incompleta.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-69 — Diseñado

- [ ] Ejecutar y conservar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; usuario ajeno para controles de acceso.
- Datos: Pedido confirmado, preparación, vehículo con despacho activo y rutas sintéticos; usar vehicleDispatchId.
- Acción original: Recursos ocupados — Acción: Asignar vehículo o responsable a rutas incompatibles.
- Resultado esperado original: Informa el conflicto y no confirma la asignación.
- Motivo pendiente: No se localizó una ejecución equivalente de asignación simultánea incompatible de vehículo/responsable.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-71 — Diseñado

- [ ] Ejecutar y conservar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; usuario ajeno para controles de acceso.
- Datos: Pedido confirmado, preparación, vehículo con despacho activo y rutas sintéticos; usar vehicleDispatchId.
- Acción original: Reversión de salida — Acción: Provocar un error durante los movimientos.
- Resultado esperado original: No quedan saldos, movimientos ni estados parciales.
- Motivo pendiente: No se localizó inyección de fallo durante los movimientos de salida. Las unitarias no sustituyen rollback real de PostgreSQL.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-72 — Diseñado

- [ ] Ejecutar y conservar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; usuario ajeno para controles de acceso.
- Datos: Pedido confirmado, preparación, vehículo con despacho activo y rutas sintéticos; usar vehicleDispatchId.
- Acción original: Acceso de reparto — Acción: Consultar rutas con un usuario no asignado.
- Resultado esperado original: La API responde 403 y no expone la ruta.
- Motivo pendiente: I4 verificó por HTTP el rechazo de una visita ajena y su ausencia en my-route; falta la consulta por identificador de una ruta ajena con respuesta 403.
- Evidencia relacionada: TR-REG.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-74 — Diseñado

- [ ] Ejecutar y conservar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; usuario ajeno para controles de acceso.
- Datos: Pedido confirmado, preparación, vehículo con despacho activo y rutas sintéticos; usar vehicleDispatchId.
- Acción original: Entrega parcial — Acción: Registrar una cantidad menor y devolución.
- Resultado esperado original: Exige observación y conserva entregado y devuelto por detalle.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Se verificaron entrega parcial y cantidades; no se ejecutó el intento negativo sin observación. Fuente vigente: I4-E01-R2; la ejecución inicial fallida permanece conservada.
- Evidencia relacionada: I4-E01-R2.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-75 — Diseñado

- [ ] Ejecutar y conservar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; usuario ajeno para controles de acceso.
- Datos: Pedido confirmado, preparación, vehículo con despacho activo y rutas sintéticos; usar vehicleDispatchId.
- Acción original: No entregada — Acción: Registrar visita sin entrega.
- Resultado esperado original: Exige observación y deja las cantidades como devolución pendiente de liquidación.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Se verificaron rechazo y retorno total; falta comprobar el requisito negativo de observación. Fuente vigente: I4-E01-R2; la ejecución inicial fallida permanece conservada.
- Evidencia relacionada: I4-E01-R2.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________
