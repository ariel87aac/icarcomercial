# I4-E01-R2: iteration-four

- Resultado: 47 comprobaciones aprobadas; 0 aserciones fallidas.
- Código de salida: 0.
- Inicio: 2026-11-22T18:01:34-04:00; fin: 2026-11-22T18:01:54-04:00 (America/La_Paz).
- Duración: 19.527 s.
- Commit base: `fbad7a810a238ced4a38badbf2dde9d29edb3213` **con cambios sin commit en las suites**.
- Versión exacta: [hashes de fuentes y diff](../version-probada.json).
- Archivo: `backend/scripts/iteration-four.acceptance.mjs`.
- Omitidas: el ejecutor no informa este contador; una interrupción no equivale a omisión voluntaria.

Comando:

```text
node evidencias-td/herramientas/aceptacion-adicional.mjs iteration-four
```

[Salida completa](salida.log) · [Texto de captura](captura.txt). No se sobrescribieron intentos anteriores. Cada repetición usó PostgreSQL descartable, red interna y trabajador de WhatsApp desactivado.

Se conservan los 46 identificadores previos y se agrega DV-CONTRATO. CP-68, CP-78, CP-162 y CP-164 se adaptan al contrato de custodia: vehículo inmutable en la ruta, reasignación auditada, envío/recepción de retornos y cierre final por el repartidor. Se conservan los controles de carga, stock, permisos, concurrencia y devoluciones; no se aceptan códigos HTTP alternativos para ocultar fallos.
