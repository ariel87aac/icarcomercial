# Casos pendientes de I4

Se conservan literalmente la acción y expectativa de la tesis. Se debe recrear un entorno descartable con datos sintéticos antes de ejecutar esta lista; los contenedores de esta campaña ya se retiraron. No se utilizará la instancia operativa de localhost:8080.

Los casos con evidencia parcial continúan pendientes: pasar una comprobación relacionada no acredita el escenario completo.

## CP-62 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso.
- Datos: Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.
- Acción original: Vehículo inactivo — Acción: Asignar un vehículo deshabilitado.
- Resultado esperado original: Rechaza la asignación.
- Motivo pendiente: El CP-62 del script prueba capacidad obligatoria, no rechazo de vehículo inactivo.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-63 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso.
- Datos: Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.
- Acción original: Pedido no preparado — Acción: Agregar a ruta un pedido sin preparación confirmada.
- Resultado esperado original: Rechaza la operación.
- Motivo pendiente: El CP-63 histórico prueba exceso de capacidad. No se localizó una aserción equivalente a agregar un pedido sin preparación confirmada.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-64 — Bloqueado

- [ ] Ejecutar y registrar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso.
- Datos: Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.
- Acción original: Asignación duplicada — Acción: Agregar una preparación a dos rutas activas.
- Resultado esperado original: Solo una ruta conserva la asignación.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones.  La suite se detuvo antes de este escenario; no se cuenta como aserción fallida del caso.
- Evidencia relacionada: I4-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-65 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso.
- Datos: Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.
- Acción original: Coordenadas ausentes — Acción: Planificar con un domicilio sin coordenadas.
- Resultado esperado original: Identifica el pedido e impide planificar hasta corregirlo o excluirlo.
- Motivo pendiente: El CP-65 histórico prueba capacidad; no se localizó el escenario sin coordenadas.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-66 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso.
- Datos: Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.
- Acción original: Mapa — Acción: Abrir una ruta con coordenadas válidas.
- Resultado esperado original: Muestra todos los puntos sin alterar datos guardados.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. El script comprueba coordenadas para el mapa, pero no renderiza ni inspecciona puntos visuales; además quedó después del fallo de creación de ruta.
- Evidencia relacionada: I4-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-67 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso.
- Datos: Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.
- Acción original: Secuencia duplicada — Acción: Asignar la misma posición a dos entregas.
- Resultado esperado original: Rechaza la secuencia y señala el conflicto.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. El script guarda posiciones únicas; falta el intento negativo con posición duplicada.
- Evidencia relacionada: I4-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-68 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso.
- Datos: Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.
- Acción original: Secuencia incompleta — Acción: Omitir una posición intermedia.
- Resultado esperado original: No permite cambiar la ruta a Planificada.
- Motivo pendiente: El CP-68 histórico cambia vehículo en Borrador, no intenta planificar una secuencia incompleta.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-69 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso.
- Datos: Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.
- Acción original: Recursos ocupados — Acción: Asignar vehículo o responsable a rutas incompatibles.
- Resultado esperado original: Informa el conflicto y no confirma la asignación.
- Motivo pendiente: No se localizó una ejecución equivalente de asignación simultánea incompatible de vehículo/responsable.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-70 — Bloqueado

- [ ] Ejecutar y registrar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso.
- Datos: Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.
- Acción original: Salida válida — Acción: Despachar una ruta Planificada.
- Resultado esperado original: Consume reservas, actualiza existencias, crea movimientos y cambia estados.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones.  La suite se detuvo antes de este escenario; no se cuenta como aserción fallida del caso.
- Evidencia relacionada: I4-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-71 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso.
- Datos: Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.
- Acción original: Reversión de salida — Acción: Provocar un error durante los movimientos.
- Resultado esperado original: No quedan saldos, movimientos ni estados parciales.
- Motivo pendiente: No se localizó inyección de fallo durante los movimientos de salida. Las unitarias no sustituyen rollback real de PostgreSQL.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-72 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso.
- Datos: Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.
- Acción original: Acceso de reparto — Acción: Consultar rutas con un usuario no asignado.
- Resultado esperado original: La API responde 403 y no expone la ruta.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Se probó custodia con dobles; falta la consulta HTTP de una ruta ajena y verificar su respuesta sin datos.
- Evidencia relacionada: TR-REG.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-73 — Bloqueado

- [ ] Ejecutar y registrar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso.
- Datos: Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.
- Acción original: Entrega completa — Acción: Registrar todos los productos como entregados.
- Resultado esperado original: Guarda resultado, cantidades, fecha y responsable.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones.  La suite se detuvo antes de este escenario; no se cuenta como aserción fallida del caso.
- Evidencia relacionada: I4-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-74 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso.
- Datos: Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.
- Acción original: Entrega parcial — Acción: Registrar una cantidad menor y devolución.
- Resultado esperado original: Exige observación y conserva entregado y devuelto por detalle.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. La entrega parcial y sus cantidades aparecen en CP-158, pero no se identificó el rechazo específico sin observación; la suite además se detuvo antes.
- Evidencia relacionada: I4-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-75 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso.
- Datos: Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.
- Acción original: No entregada — Acción: Registrar visita sin entrega.
- Resultado esperado original: Exige observación y deja las cantidades como devolución pendiente de liquidación.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. El rechazo con retorno total aparece en CP-159, pero falta comprobar el requisito negativo de observación; la suite se detuvo antes.
- Evidencia relacionada: I4-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-77 — Bloqueado

- [ ] Ejecutar y registrar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso.
- Datos: Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.
- Acción original: Devolución — Acción: Liquidar con cantidades aceptadas por Almacén.
- Resultado esperado original: Genera movimientos de entrada vinculados sin borrar la salida.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones.  La suite se detuvo antes de este escenario; no se cuenta como aserción fallida del caso.
- Evidencia relacionada: I4-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-78 — Bloqueado

- [ ] Ejecutar y registrar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso.
- Datos: Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.
- Acción original: Liquidación operativa — Acción: Liquidar una ruta Finalizada.
- Resultado esperado original: Registra totales, observación, usuario y estado Liquidada sin pagos.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones.  La suite se detuvo antes de este escenario; no se cuenta como aserción fallida del caso.
- Evidencia relacionada: I4-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-79 — Bloqueado

- [ ] Ejecutar y registrar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso.
- Datos: Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.
- Acción original: Concurrencia — Acción: Despachar simultáneamente la misma ruta.
- Resultado esperado original: Solo una operación se confirma; la otra informa conflicto.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones.  La suite se detuvo antes de este escenario; no se cuenta como aserción fallida del caso.
- Evidencia relacionada: I4-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-80 — Bloqueado

- [ ] Ejecutar y registrar evidencia.
- Rol: Almacén, Distribución y repartidor asignado; cuenta ajena para controles de acceso.
- Datos: Pedido confirmado con stock, preparación, despacho de vehículo vigente, ruta y responsables ficticios. Usar el contrato actual vehicleDispatchId.
- Acción original: Historial — Acción: Completar preparación, ruta, visitas y liquidación.
- Resultado esperado original: Todos los eventos se consultan en orden con usuario y fecha.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones.  La suite se detuvo antes de este escenario; no se cuenta como aserción fallida del caso.
- Evidencia relacionada: I4-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________
