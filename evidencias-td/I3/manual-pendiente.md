# Casos pendientes de I3

Se conservan literalmente la acción y expectativa de la tesis. Se debe recrear un entorno descartable con datos sintéticos antes de ejecutar esta lista; los contenedores de esta campaña ya se retiraron. No se utilizará la instancia operativa de localhost:8080.

Los casos con evidencia parcial continúan pendientes: pasar una comprobación relacionada no acredita el escenario completo.

## CP-33 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Producción con áreas asignadas; Comercialización/Almacén para sus operaciones.
- Datos: Pedidos en varios estados/fechas, dos líneas y áreas, presentaciones con diferentes factores y cantidades; base sin datos operativos.
- Acción original: Solo Confirmados — Acción: Generar con pedidos en Borrador, Recibido y Confirmado.
- Resultado esperado original: Incluye únicamente los detalles Confirmados elegibles.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. Se consolidaron confirmados; no se incluyeron simultáneamente Borradores y Recibidos para demostrar su exclusión.
- Evidencia relacionada: I3-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________

## CP-36 — Diseñado

- [ ] Ejecutar y registrar evidencia.
- Rol: Producción con áreas asignadas; Comercialización/Almacén para sus operaciones.
- Datos: Pedidos en varios estados/fechas, dos líneas y áreas, presentaciones con diferentes factores y cantidades; base sin datos operativos.
- Acción original: Agrupación por producto — Acción: Varios pedidos contienen el mismo producto.
- Resultado esperado original: Obtiene una fila y suma correctamente sus aportes.
- Motivo pendiente: correspondencia inferida por comportamiento y aserciones. La suite conserva filas por presentación del mismo producto. La tesis pide una sola fila por producto: criterios diferentes que requieren revisión del autor, sin cambiar el caso original.
- Evidencia relacionada: I3-E01.
- Resultado obtenido: ____________________
- Estado, fecha, responsable y evidencia: ____________________
