# TR-WF-R2: workflow

- Resultado: 22 comprobaciones aprobadas; 0 aserciones fallidas.
- Código de salida: 0.
- Inicio: 2026-11-22T18:01:54-04:00; fin: 2026-11-22T18:02:13-04:00 (America/La_Paz).
- Duración: 19.455 s.
- Commit base: `fbad7a810a238ced4a38badbf2dde9d29edb3213` **con cambios sin commit en las suites**.
- Versión exacta: [hashes de fuentes y diff](../version-probada.json).
- Archivo: `backend/scripts/order-workflow.acceptance.mjs`.
- Omitidas: el ejecutor no informa este contador; una interrupción no equivale a omisión voluntaria.

Comando:

```text
npm --prefix backend run test:acceptance:isolated -- workflow
```

[Salida completa](salida.log) · [Texto de captura](captura.txt). No se sobrescribieron intentos anteriores. Cada repetición usó PostgreSQL descartable, red interna y trabajador de WhatsApp desactivado.

WF-01 a WF-22 conservan sus aserciones previas. Se crea un despacho y se verifica la derivación de vehículo/responsable. El canal ficticio habilita el encolado hacia una URL local sin proveedor; el trabajador sigue desactivado. La aserción final exige cero registros en notificaciones_intentos de toda la base.
