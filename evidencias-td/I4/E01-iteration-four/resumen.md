# I4-E01: iteration-four

- Estado de la suite: Fallida.
- Commit: `fbad7a810a238ced4a38badbf2dde9d29edb3213`.
- Inicio: 2026-11-22T17:10:47-04:00 (America/La_Paz).
- Fin: 2026-11-22T17:11:02-04:00.
- Duración externa medida: 15.009 s.
- Archivos: `backend/scripts/iteration-four.acceptance.mjs`.
- Resultado: 12 aprobadas, 1 fallidas; ejecución interrumpida.
- Código de salida: 1.
- Omitidas: no informado por el ejecutor de aceptación.

- Marcadores de comprobación no alcanzados: 34. Incluyen el punto de interrupción; no equivalen a pruebas omitidas informadas por el ejecutor.

Comando exacto:

```text
node evidencias-td/herramientas/aceptacion-adicional.mjs iteration-four
```

Fallo conservado:

```text
AssertionError [ERR_ASSERTION]: CP-153: se esperaba HTTP 201, se recibió 400: {"statusCode":400,"error":"Bad Request","message":["property vehicleId should not exist","property responsibleIds should not exist","property principalResponsibleId should not exist","vehicleDispatchId must be a UUID"],"path":"/api/distribution-routes","timestamp":"2026-11-22T21:11:01.857Z"}
```

Referencia histórica del 2 de noviembre de 2026: 46 reglas documentadas (no se afirma aprobación previa); ejecución actual: 12. No se presupone igualdad de alcance ni se suman ambas ejecuciones.

La salida completa está en `salida.log`. `captura.txt` conserva el encabezado de procedencia y las últimas líneas del log. Los controles de esta suite no acreditan por sí solos todos los casos de la iteración.
