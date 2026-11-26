# I4-E01-R1: iteration-four

- Resultado: 16 comprobaciones aprobadas; 1 aserciones fallidas.
- Código de salida: 1.
- Inicio: 2026-11-22T17:59:27-04:00; fin: 2026-11-22T17:59:43-04:00 (America/La_Paz).
- Duración: 15.156 s.
- Commit base: `fbad7a810a238ced4a38badbf2dde9d29edb3213` **con cambios sin commit en las suites**.
- Versión exacta: [hashes de fuentes y diff](../version-probada.json).
- Archivo: `backend/scripts/iteration-four.acceptance.mjs`.
- Omitidas: el ejecutor no informa este contador; una interrupción no equivale a omisión voluntaria.

Comando:

```text
node evidencias-td/herramientas/aceptacion-adicional.mjs iteration-four
```

Fallo conservado:

```text
AssertionError [ERR_ASSERTION]: reasignar pedido al nuevo despacho: se esperaba HTTP 201, se recibió 409: {"statusCode":409,"error":"Conflict","message":"Almacén debe entregar la preparación a Distribución antes de asignarla a una ruta","path":"/api/distribution-routes","timestamp":"2026-11-22T21:59:42.661Z"}
```

[Salida completa](salida.log) · [Texto de captura](captura.txt). No se sobrescribieron intentos anteriores. Cada repetición usó PostgreSQL descartable, red interna y trabajador de WhatsApp desactivado.

Esta ejecución se interrumpió en la aserción indicada. Sólo se acreditan las comprobaciones registradas antes del fallo; los ajustes y resultados de R2 no se atribuyen a este intento. Consultar los hashes y el diff propios de esta revisión.
