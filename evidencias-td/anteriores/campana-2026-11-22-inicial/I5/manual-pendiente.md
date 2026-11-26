# Casos pendientes de I5

Se conservan literalmente la acción y expectativa de la tesis. Se debe recrear un entorno descartable con datos sintéticos antes de ejecutar esta lista; los contenedores de esta campaña ya se retiraron. No se utilizará la instancia operativa de localhost:8080.

Los casos con evidencia parcial continúan pendientes: pasar una comprobación relacionada no acredita el escenario completo.

## CP-84 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Expiración — Acción: Consultar un enlace vencido.
- Resultado esperado original: No entrega datos y muestra el mismo mensaje genérico.
- Motivo pendiente: Las pruebas de order-links son enlaces de confirmación de Pedidos, no expiración de seguimiento público; no se equiparan.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-85 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Revocación — Acción: Revocar y volver a consultar el enlace.
- Resultado esperado original: El acceso deja de estar disponible y la acción queda auditada.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Se verificó revocación inmediata; no se consultó la auditoría de la revocación.
- Evidencia relacionada: I5-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-86 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Datos mínimos — Acción: Abrir un enlace activo.
- Resultado esperado original: No muestra precios, saldo, dirección completa, otros clientes ni ubicación del vehículo.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Se verificó ausencia de customer, total y address; falta comprobar el conjunto completo de campos privados y ubicación descrito.
- Evidencia relacionada: I5-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-87 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Propiedad — Acción: Abrir desde Mis compras un pedido ajeno.
- Resultado esperado original: La API responde 403 y no expone el enlace.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Se comprueba ForbiddenException en el servicio; no se ejecutó la ruta Mis compras por HTTP.
- Evidencia relacionada: TR-REG.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-88 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Estado público — Acción: Actualizar estados internos del pedido y preparación.
- Resultado esperado original: Proyecta el estado público definido y conserva historial.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Se observaron estados hasta Preparado; la ruta y el historial posterior quedaron bloqueados por el contrato HTTP de creación de rutas.
- Evidencia relacionada: TR-WF.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-89 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Ruta sin salida — Acción: Consultar un pedido asignado a una ruta no iniciada.
- Resultado esperado original: Muestra el estado sin rango de llegada.
- Motivo pendiente: No se localizó aserción específica de ausencia del rango de llegada en una ruta todavía no iniciada.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-90 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Estimación inicial — Acción: Registrar salida con posición, promedio y tolerancia conocidos.
- Resultado esperado original: Calcula el intervalo esperado con la fórmula inicial.
- Motivo pendiente: No se localizó prueba de la fórmula del intervalo de llegada con promedio y tolerancia conocidos.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-91 — Bloqueado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Paradas — Acción: Completar una visita anterior.
- Resultado esperado original: Disminuye las paradas pendientes y no revela sus datos.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Comprueba disminución de turno al completar visitas anteriores; no declara recepción de WhatsApp. La suite se detuvo antes de este escenario; no se cuenta como aserción fallida del caso.
- Evidencia relacionada: TR-WF.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-92 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Reestimación — Acción: Registrar sucesivamente resultados de visita.
- Resultado esperado original: Recalcula desde el último evento y el promedio vigente.
- Motivo pendiente: WF-10 comprueba turnos; no verifica la fórmula de reestimación del intervalo desde el último evento.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-93 — Bloqueado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Estado final — Acción: Registrar entrega completa o no completada.
- Resultado esperado original: Publica el estado final y deja de mostrar un rango activo.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones.  La suite se detuvo antes de este escenario; no se cuenta como aserción fallida del caso.
- Evidencia relacionada: TR-WF.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-94 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Configuración — Acción: Registrar valores no positivos o una vigencia superpuesta.
- Resultado esperado original: Rechaza la configuración sin modificar la vigente.
- Motivo pendiente: No se localizó prueba de valores no positivos y vigencias superpuestas de configuración de seguimiento.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-95 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Plantilla — Acción: Usar una plantilla inactiva o variable no autorizada.
- Resultado esperado original: No crea el envío e informa la validación.
- Motivo pendiente: Preferencias de eventos no equivalen a probar plantilla inactiva y variable no autorizada.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-96 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Evento — Acción: Alcanzar el umbral de próxima entrega.
- Resultado esperado original: Genera una notificación con la plantilla correcta.
- Motivo pendiente: No se localizó ejecución específica del umbral de próxima entrega con plantilla esperada.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-97 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Idempotencia — Acción: Procesar dos veces el mismo evento.
- Resultado esperado original: Se conserva una sola notificación lógica.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. WF-14 comprueba mensajes principales únicos; no repite explícitamente el mismo evento y quedó sin alcanzar.
- Evidencia relacionada: TR-WF.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-98 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Cola — Acción: Confirmar la operación que origina el mensaje.
- Resultado esperado original: La operación finaliza y el envío se procesa fuera de su transacción.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. La cola se probó aisladamente; falta demostrar que la operación de negocio confirma antes del procesamiento y fuera de su transacción.
- Evidencia relacionada: TR-REG.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-99 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Envío correcto — Acción: Simular respuesta aceptada por el proveedor.
- Resultado esperado original: Guarda identificador, intento, fecha y estado Enviada.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Proveedor simulado: se verificaron intento SENT y providerMessageId; no se comprobó explícitamente la fecha persistida.
- Evidencia relacionada: TR-REG.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-100 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Fallo recuperable — Acción: Simular tiempo de espera o error temporal.
- Resultado esperado original: Registra el intento y programa un reintento limitado.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Se comprobó estado RETRY ante 503; no se agotó ni verificó el límite de reintentos.
- Evidencia relacionada: TR-REG.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-101 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Fallo definitivo — Acción: Simular número inválido o rechazo definitivo.
- Resultado esperado original: Marca Fallida y no reintenta fuera de la política.
- Motivo pendiente: No se localizó prueba del fallo definitivo por número inválido/rechazo que agote o impida nuevos reintentos.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-102 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Webhook — Acción: Recibir confirmación válida de entrega.
- Resultado esperado original: Actualiza a Entregada al destinatario y conserva el callback.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. La suite solo envió un webhook sin autorización y verificó 403/503; no acredita callback válido ni cambio a Entregada.
- Evidencia relacionada: I5-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-103 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Webhook duplicado — Acción: Repetir el mismo identificador externo.
- Resultado esperado original: No duplica historial ni altera nuevamente el estado.
- Motivo pendiente: No se localizó una ejecución con dos callbacks válidos del mismo identificador externo.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-104 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Reenvío manual — Acción: Reenviar con un usuario autorizado y otro sin permiso.
- Resultado esperado original: Crea un nuevo envío para el primero y rechaza al segundo.
- Motivo pendiente: No se localizó ejecución de reenvío manual con un usuario autorizado y otro sin permiso.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-105 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Límite público — Acción: Superar las consultas permitidas.
- Resultado esperado original: Responde 429 sin revelar información y se recupera al finalizar la ventana.
- Motivo pendiente: El ejecutor usa PUBLIC_TRACKING_RATE_LIMIT=10000 para las suites. No se ejecutó saturación 429 y recuperación de ventana.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-106 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Visitante público, cliente ficticio y operador de mensajería con permisos específicos.
- Datos: Pedido y enlaces sintéticos; canal desactivado; proveedor y callbacks simulados. NOTIFICATION_WORKER_ENABLED=false; sin tokens ni teléfonos reales.
- Acción original: Límite comercial — Acción: Intentar emitir Pago recibido desde la quinta iteración.
- Resultado esperado original: No genera notificación; el contrato permanece reservado para la sexta iteración.
- Motivo pendiente: La tesis describe el límite temporal de I5 antes de I6. El commit final incluye payment.received y preferencias de cobro; se requiere conciliar la fase histórica, no inventar su aprobación.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________
