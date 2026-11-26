# Casos pendientes de I6

Se conservan literalmente la acción y expectativa de la tesis. Se debe recrear un entorno descartable con datos sintéticos antes de ejecutar esta lista; los contenedores de esta campaña ya se retiraron. No se utilizará la instancia operativa de localhost:8080.

Los casos con evidencia parcial continúan pendientes: pasar una comprobación relacionada no acredita el escenario completo.

## CP-107 — Bloqueado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Venta asociada a entrega — Acción: Registrar una entrega completa y otra parcial en datos de prueba y consultar sus ventas.
- Resultado esperado original: Cada entrega genera automáticamente una venta con las cantidades efectivamente entregadas y su referencia de origen.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. La venta automática desde entrega se comprueba en I4. I6/CP-109 emite mediante POST /sales desde una visita sintética y no sustituye este caso. La suite se detuvo antes de este escenario; no se cuenta como aserción fallida del caso.
- Evidencia relacionada: I4-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-108 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Entrega inválida — Acción: Intentar vender una entrega no confirmada o no realizada.
- Resultado esperado original: Rechaza la operación sin crear registros.
- Motivo pendiente: No se localizó rechazo de emisión desde una entrega no confirmada o no realizada.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-110 — Bloqueado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Entrega parcial — Acción: Registrar una entrega parcial y consultar la venta generada automáticamente.
- Resultado esperado original: El detalle y total usan únicamente cantidades entregadas.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones.  La suite se detuvo antes de este escenario; no se cuenta como aserción fallida del caso.
- Evidencia relacionada: I4-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-111 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Precio histórico — Acción: Modificar el catálogo después de emitir.
- Resultado esperado original: La venta conserva el precio y descuento originales.
- Motivo pendiente: No se modificó el catálogo después de emitir una venta para comparar el snapshot de precio y descuento.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-112 — Bloqueado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Vencimiento — Acción: Emitir para contado y para crédito conocido.
- Resultado esperado original: Calcula las fechas esperadas según la condición copiada.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. El cálculo puro addDays pasó en unitarias, pero no sustituye ambas emisiones contado/crédito bloqueadas. La suite se detuvo antes de este escenario; no se cuenta como aserción fallida del caso.
- Evidencia relacionada: I4-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-113 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Numeración — Acción: Emitir comprobantes simultáneos.
- Resultado esperado original: Asigna serie y números únicos, consecutivos y sin duplicidad.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. CP-170 prueba numeración incremental y mínimo 1; no emite comprobantes simultáneamente.
- Evidencia relacionada: I6-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-114 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Documento interno — Acción: Descargar el comprobante.
- Resultado esperado original: Muestra origen, detalle, total y leyenda de uso interno.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Se obtuvo HTTP 200, tipo PDF y firma %PDF; no se inspeccionaron visualmente origen, detalle, total y leyenda.
- Evidencia relacionada: I6-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-115 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Pago inválido — Acción: Registrar importe cero o negativo.
- Resultado esperado original: Rechaza el pago sin aplicaciones ni movimientos.
- Motivo pendiente: No se localizó ejecución de pagos cero y negativos con comprobación de ausencia de aplicaciones y movimientos.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-116 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Referencia — Acción: Usar transferencia sin referencia y efectivo sin referencia.
- Resultado esperado original: Rechaza la primera y admite la segunda según configuración.
- Motivo pendiente: No se localizó prueba comparativa de transferencia sin referencia y efectivo sin referencia.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-117 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Aplicación múltiple — Acción: Distribuir un pago entre dos ventas del mismo cliente.
- Resultado esperado original: La suma aplicada coincide con el pago y se conserva el detalle.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. La aplicación automática comprobó una sola venta; no distribuyó un pago entre dos ventas.
- Evidencia relacionada: I6-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-118 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Clientes distintos — Acción: Aplicar el pago a una venta de otro cliente.
- Resultado esperado original: Rechaza la aplicación sin modificar saldos.
- Motivo pendiente: No se localizó aplicación de un pago a una venta de otro cliente con verificación de saldos intactos.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-119 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Sobreaplicación — Acción: Aplicar más que el pago o el saldo.
- Resultado esperado original: Rechaza la confirmación y no crea créditos.
- Motivo pendiente: No se localizó intento de sobreaplicación por encima del pago o saldo con comprobación de ausencia de créditos.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-120 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Pago parcial — Acción: Confirmar Bs 300 sobre una venta de Bs 540.
- Resultado esperado original: Saldo Bs 240 y estado Pago parcial.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Se confirmó la mitad de una venta sintética; no se ejecutó exactamente Bs 300 sobre Bs 540.
- Evidencia relacionada: I6-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-121 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Pago total — Acción: Confirmar el saldo restante.
- Resultado esperado original: Saldo cero, estado Pagada y cuenta actualizada.
- Motivo pendiente: No se completó el saldo restante después del pago parcial; la suite lo anuló para probar reversión.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-122 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Atomicidad — Acción: Provocar un fallo durante la confirmación.
- Resultado esperado original: Revierte pago, aplicaciones, movimientos y saldos.
- Motivo pendiente: No se inyectó un fallo dentro de la confirmación de cobro para verificar rollback de pago, aplicaciones y saldo.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-123 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Concurrencia — Acción: Confirmar dos pagos sobre el mismo saldo simultáneamente.
- Resultado esperado original: Uno se confirma y el otro se rechaza o recalcula sin saldo negativo.
- Motivo pendiente: No se localizaron dos confirmaciones de cobro concurrentes sobre el mismo saldo.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-124 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Estado de cuenta — Acción: Consultar la secuencia de venta y pagos.
- Resultado esperado original: Débitos, créditos y saldo resultante coinciden cronológicamente.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Se verificó saldo y presencia de la referencia del pago; no se contrastó toda la secuencia cronológica de débitos/créditos.
- Evidencia relacionada: I6-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-125 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Propiedad — Acción: Un cliente consulta una cuenta ajena.
- Resultado esperado original: Responde 403 sin exponer documentos ni saldos.
- Motivo pendiente: No se localizó consulta HTTP de la cuenta financiera de otro cliente con 403 y ausencia de documentos/saldos.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-126 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Enlace público — Acción: Abrir el seguimiento de un pedido con venta y pago.
- Resultado esperado original: No muestra información financiera ni enlaces de comprobante.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Se verificó una vista pública sin total, pero el pedido de I5 no tenía venta y pago; falta el escenario financiero específico.
- Evidencia relacionada: I5-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-127 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Vencimiento — Acción: Consultar antes y después de la fecha de vencimiento.
- Resultado esperado original: Clasifica la cuenta como Vigente y luego Vencida.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Se forzó una venta vencida y se verificó hasOverdue; no se comparó esa misma cuenta antes y después de vencer.
- Evidencia relacionada: I6-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-128 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Antigüedad — Acción: Evaluar fechas de corte en los límites 30, 60, 90 y 91 días.
- Resultado esperado original: Asigna cada saldo al rango correspondiente.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. La unitaria cubre 30, 60 y un valor mayor de 90 días; faltan los cortes exactos 90 y 91 solicitados.
- Evidencia relacionada: TR-REG.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-129 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Reportes — Acción: Comparar ventas, pagos y cartera con datos de origen.
- Resultado esperado original: Los totales y filtros coinciden con las consultas operativas.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. La suite descargó VENTAS y consultó cartera, pero no concilió filas y totales de los tres reportes con sus fuentes.
- Evidencia relacionada: I6-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-130 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Exportación — Acción: Exportar los formatos PDF y Excel disponibles con filtros y revisar el documento resultante.
- Resultado esperado original: Conserva filas, totales, fecha de corte y permisos.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Solo se descargaron CSV y PDF con HTTP 200 y tamaño >20 bytes. No se ejecutó Excel ni verificación visual, totales y permisos.
- Evidencia relacionada: I6-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-131 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Evento — Acción: Confirmar un pago válido.
- Resultado esperado original: Publica una sola vez payment.received después del commit.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Se consultó un único evento de salida asociado al pago; no se instrumentó la publicación posterior al commit.
- Evidencia relacionada: I6-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-132 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Notificación — Acción: Reprocesar el evento del mismo pago.
- Resultado esperado original: La integración de I5 no duplica la notificación lógica.
- Motivo pendiente: No se reprocesó el mismo evento de pago para comprobar una sola notificación lógica de I5.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-133 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Anulación — Acción: Anular un pago autorizado con motivo.
- Resultado esperado original: Crea contramovimientos y restaura saldos y estados.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Se observó ANULADO y saldo restaurado; no se consultaron expresamente los contramovimientos y todos los estados vinculados.
- Evidencia relacionada: I6-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-134 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Autorización — Acción: Intentar anular o exportar sin permiso.
- Resultado esperado original: Responde 403 y registra el intento según la política.
- Motivo pendiente: No se localizó intento de anulación/exportación comercial con usuario sin permiso y consulta de su auditoría.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-136 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Auditoría — Acción: Emitir, confirmar, anular y exportar.
- Resultado esperado original: Conserva usuario, fecha, origen, estados y motivo cuando aplica.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. La unitaria acredita auditoría de descarga; falta verificar el conjunto emisión, confirmación, anulación y exportación con estados y motivos.
- Evidencia relacionada: TR-REG.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-137 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Caja/Comercialización y cliente ficticio; cuenta sin permisos para rechazos.
- Datos: Dos clientes ficticios, entregas y ventas de prueba. Para CP-120/121 usar venta Bs 540 y pagos Bs 300/Bs 240. Para antigüedad usar cortes exactos 30/60/90/91.
- Acción original: Fin a fin — Acción: Entregar, vender, pagar parcialmente, completar el pago y consultar la cuenta.
- Resultado esperado original: Todo el recorrido queda trazable y con saldos correctos.
- Motivo pendiente: El recorrido completo no se ejecutó: la suite I4 falló antes de la ruta; I6 creó una visita sintética, pagó parcialmente y anuló, sin completar el pago.
- Evidencia relacionada: no localizada.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________
