# TR-WF: workflow

- Estado de la suite: Fallida.
- Commit: `fbad7a810a238ced4a38badbf2dde9d29edb3213`.
- Inicio: 2026-11-22T17:10:09-04:00 (America/La_Paz).
- Fin: 2026-11-22T17:10:26-04:00.
- Duración externa medida: 16.069 s.
- Archivos: `backend/scripts/order-workflow.acceptance.mjs`.
- Resultado: 6 aprobadas, 1 fallidas; ejecución interrumpida.
- Código de salida: 1.
- Omitidas: no informado por el ejecutor de aceptación.

- Marcadores de comprobación no alcanzados: 16. Incluyen el punto de interrupción; no equivalen a pruebas omitidas informadas por el ejecutor.

Comando exacto:

```text
npm --prefix backend run test:acceptance:isolated -- workflow
```

Fallo conservado:

```text
AssertionError [ERR_ASSERTION]: /api/distribution-routes: se esperaba HTTP 201, se recibió 400: {"statusCode":400,"error":"Bad Request","message":["property vehicleId should not exist","property responsibleIds should not exist","property principalResponsibleId should not exist","vehicleDispatchId must be a UUID"],"path":"/api/distribution-routes","timestamp":"2026-11-22T21:10:25.360Z"}
```

Referencia histórica del 2 de noviembre de 2026: 22 aprobadas; ejecución actual: 6. No se presupone igualdad de alcance ni se suman ambas ejecuciones.

La salida completa está en `salida.log`. `captura.txt` conserva el encabezado de procedencia y las últimas líneas del log. Los controles de esta suite no acreditan por sí solos todos los casos de la iteración.
