# I1-E04: Seguridad, clientes, zonas y administrador

- Estado de la suite: Aprobada.
- Commit: `fbad7a810a238ced4a38badbf2dde9d29edb3213`.
- Inicio: 2026-11-22T17:10:37-04:00 (America/La_Paz).
- Fin: 2026-11-22T17:10:39-04:00.
- Duración externa medida: 1.966 s.
- Archivos: `backend/src/modulos/seguridad`, `backend/src/modulos/clientes`, `backend/src/modulos/zonas-reparto`, `backend/scripts/recover-admin.test.mjs`, `backend/scripts/bootstrap-production-admin.test.mjs`.
- Resultado: 19 aprobadas, 0 fallidas, 0 omitidas.
- Código de salida: 0.
- Omitidas: 0.

Comando exacto:

```text
npm --prefix backend run test -- src/modulos/seguridad src/modulos/clientes src/modulos/zonas-reparto --reporter=verbose --reporter=json --outputFile=/Users/ariel/Documents/PROYECTO_DE_GRADO/sistemacomercial/evidencias-td/I1/E04-unitarias/vitest.json
node --test --test-reporter=tap backend/scripts/recover-admin.test.mjs backend/scripts/bootstrap-production-admin.test.mjs
```

Se registraron 9 pruebas Vitest y 10 pruebas node:test (4 de recuperación y 6 de bootstrap). Estas últimas usan dobles de persistencia; no se creó una cuenta en producción.

La salida completa está en `salida.log`. `captura.txt` conserva el encabezado de procedencia y las últimas líneas del log. Los controles de esta suite no acreditan por sí solos todos los casos de la iteración.
