# Informe de ejecución ICAR

Se ejecutaron 18 grupos de evidencia (7 unitarios y 11 de aceptación): 16 aprobaron y 2 se interrumpieron por aserciones. La regresión Vitest registró 180 pruebas aprobadas en 44 archivos, y las pruebas node:test de administrador registraron otras 10 aprobadas en I1-E04; sus alcances se informan por separado. Commit `fbad7a810a238ced4a38badbf2dde9d29edb3213`. Fechas y horas completas en cada entorno, zona America/La_Paz.

Los 137 casos de la tesis quedaron clasificados: 64 Aprobados, 0 Fallidos, 12 Bloqueados y 61 Diseñados. Los fallos de suite ocurrieron en preparación de rutas (CP-153 histórico y antes de WF-07), fuera de una equivalencia directa con un CP único del apéndice. Se registran como fallos de suite y se bloquean sus casos dependientes, sin inventar resultados individuales.

## Resumen por iteración

Las cifras siguientes cuentan suites/grupos, no casos únicos ni suma de aserciones. La cobertura se informa aparte, aunque aparece como evidencia en cada iteración.

| Iteración | Suites ejecutadas | Aprobadas | Fallidas | No ejecutadas | Cobertura líneas / ramas / funciones |
|---|---:|---:|---:|---:|---|
| I1 | 4 | 4 | 0 | 0 | 14.8% / 13.27% / 11.39% |
| I2 | 2 | 2 | 0 | 0 | 28.74% / 18.58% / 27.77% |
| I3 | 5 | 5 | 0 | 0 | 27.13% / 24.37% / 35.75% |
| I4 | 1 | 0 | 1 | 0 | 21.39% / 21.31% / 24.34% |
| I5 | 2 | 2 | 0 | 1 | 28.34% / 23.36% / 27.4% |
| I6 | 2 | 2 | 0 | 0 | 15.38% / 16.92% / 25.9% |
| Transversal | 2 | 1 | 1 | 1 (frontend sin suite) | Global: 22.79% / 22.70% / 27.28% |

I4-E02 es referencia a TR-REG, no otra ejecución. La única suite externa excluida en I5 es WhatsApp real. Las siete suites ofrecidas por el ejecutor original y las cuatro adicionales se ejecutaron en bases separadas.

## Fallos conservados

### I4-E01: iteration-four

Se registraron 12 marcadores aprobados antes de detenerse.

```text
AssertionError [ERR_ASSERTION]: CP-153: se esperaba HTTP 201, se recibió 400: {"statusCode":400,"error":"Bad Request","message":["property vehicleId should not exist","property responsibleIds should not exist","property principalResponsibleId should not exist","vehicleDispatchId must be a UUID"],"path":"/api/distribution-routes","timestamp":"2026-11-22T21:11:01.857Z"}
```

[Log completo](I4/E01-iteration-four/salida.log). Casos CP bloqueados asociados: CP-64, CP-70, CP-73, CP-77, CP-78, CP-79, CP-80, CP-107, CP-110, CP-112. Los casos con correspondencia solo parcial permanecen Diseñados y se detallan en los CSV.

### TR-WF: workflow

Se registraron 6 marcadores aprobados antes de detenerse.

```text
AssertionError [ERR_ASSERTION]: /api/distribution-routes: se esperaba HTTP 201, se recibió 400: {"statusCode":400,"error":"Bad Request","message":["property vehicleId should not exist","property responsibleIds should not exist","property principalResponsibleId should not exist","vehicleDispatchId must be a UUID"],"path":"/api/distribution-routes","timestamp":"2026-11-22T21:10:25.360Z"}
```

[Log completo](transversal/flujo-unificado/salida.log). Casos CP bloqueados asociados: CP-91, CP-93. Los casos con correspondencia solo parcial permanecen Diseñados y se detallan en los CSV.

Ambas suites envían vehicleId, responsibleIds y principalResponsibleId a POST /api/distribution-routes; el DTO vigente exige vehicleDispatchId y rechaza los campos anteriores. Se contrastó backend/src/modulos/distribucion/dto/distribution.dto.ts, CreateDistributionRouteDto. Es una incompatibilidad entre scripts y contrato actual; no demuestra por sí sola un fallo del recorrido mediante la interfaz vigente. No se cambiaron pruebas ni aplicación para ocultarla.

## Comparación con el 2 de noviembre de 2026

| Evidencia | Registro histórico | Ejecución actual |
|---|---|---|
| I1-E01 | 9 aprobadas | 9 aprobadas, 0 fallidas |
| I1-E02 | 3 aprobadas | 3 aprobadas, 0 fallidas, 0 omitidas |
| I2-E01 | 47 aprobadas | 47 aprobadas, 0 fallidas |
| I3-E01 | 27 aprobadas | 27 aprobadas, 0 fallidas |
| I3-E02 | 12 aprobadas | 12 aprobadas, 0 fallidas |
| I3-E04 | 6 aprobadas | 6 aprobadas, 0 fallidas |
| I3-E06 | 19 aprobadas | 10 aprobadas, 0 fallidas, 0 omitidas |
| I4-E01 | 46 reglas documentadas | 12 aprobadas, 1 fallidas; ejecución interrumpida |
| TR-REG | 166 aprobadas | 180 aprobadas, 0 fallidas, 0 omitidas |
| TR-WF | 22 aprobadas | 6 aprobadas, 1 fallidas; ejecución interrumpida |
| I3-E03 | PASS sin recuento | PASS sin recuento |

Regresión: 166 pruebas en 38 archivos históricamente frente a 180 en 44 actuales. Arquitectura/composición: 19 históricas frente a 10 en los dos archivos actuales; no se presume equivalencia de alcance. Las suites sin referencia cuantitativa no reciben cifras históricas inventadas.

## Casos pendientes para ejecución manual o complementaria

| Iteración | Aprobados | Fallidos | Bloqueados | Diseñados | Total pendiente |
|---|---:|---:|---:|---:|---:|
| [I1](I1/manual-pendiente.md) | 12 | 0 | 0 | 0 | 0 |
| [I2](I2/manual-pendiente.md) | 19 | 0 | 0 | 1 | 1 |
| [I3](I3/manual-pendiente.md) | 20 | 0 | 0 | 2 | 2 |
| [I4](I4/manual-pendiente.md) | 8 | 0 | 7 | 11 | 18 |
| [I5](I5/manual-pendiente.md) | 3 | 0 | 2 | 21 | 23 |
| [I6](I6/manual-pendiente.md) | 2 | 0 | 3 | 26 | 29 |

Además quedan DOM-04 a DOM-08 de la matriz complementaria, fuera de los 137 CP. Cada lista conserva acción/expectativa original y añade rol, datos sintéticos y espacio para resultado. No se realizó revisión visual del frontend ni de PDF/Excel; descargar bytes o compilar no se presentó como inspección visual.

## Diferencias y límites

- No existe manifiesto raíz; se usaron los dos manifiestos npm de las aplicaciones.
- El proveedor de cobertura ya estaba instalado. Se produjo JSON y HTML sin instalar dependencias.
- Se añadió infraestructura de evidencia para I1/I4/I5/I6 bajo herramientas, sin editar los scripts originales. I5/I6 requieren fixtures sintéticos; I5 requiere PUBLIC_APP_URL=http://localhost:8080.
- Seguridad, domicilios y auditoría no son módulos raíz independientes; la asignación real está en README. Resumen se relaciona con I4.
- Los códigos CP se reutilizan: en I5 CP-81 significa permisos, y en I6 CP-107 también significa permisos. Solo se aprobaron correspondencias por comportamiento.
- CP-20 de la tesis plantea 24 horas y la prueba comprueba cierre configurable. CP-36 plantea una fila por producto, mientras la prueba preserva presentaciones separadas. CP-106 conserva un límite histórico anterior a I6. Estos casos no se declararon aprobados.
- I6 tiene 19 comprobaciones aprobadas, pero no cubre por completo los 31 escenarios de la tesis: falta, entre otros, concurrencia/rollback de cobros, pagos exactos del ejemplo, escenarios de permisos y recorrido completo.
- Cobertura global: líneas 1574/6906 (22.79%), ramas 857/3774 (22.70%), funciones 462/1693 (27.28%). Incluye módulos sin ejecutar. No mide aceptación HTTP, node:test ni requisitos; los porcentajes no se deducen de las 180 pruebas.
- No hay suite frontend configurada; no se inventó un comando ng test.
- Pillow no estaba disponible; se entregó captura.txt, sin PNG y sin instalación.
- El árbol inicial tenía evidencias-td sin seguimiento. El código probado corresponde al commit registrado; los auxiliares/evidencias son cambios sin commit. No se hizo commit ni push.
- Se corrigió una ocultación excesiva de nombres técnicos en las capturas preliminares. Las unitarias se recapturaron; aceptación se restauró desde sus logs originales conservados en output/acceptance, sin repetir ni modificar aserciones. Las capturas preliminares están identificadas en anteriores y excluidas de los resultados finales.

## Decisiones que quedan para el autor

1. Revisar la asignación de módulos y las diferencias de redacción CP-20, CP-36 y CP-106.
2. Resolver en una tarea separada la incompatibilidad de creación de rutas de las suites I4/flujo unificado, conservando estos fallos como evidencia de esta campaña.
3. Ejecutar los casos manuales/complementarios antes de afirmar cobertura completa de los 137 CP.

No se requiere instalar el proveedor de cobertura. No se solicita autorización para WhatsApp: los envíos reales permanecen excluidos por la instrucción vigente.

## Seguridad y reproducibilidad

Se descartaron variables de conexión heredadas; aceptación usó exclusivamente PostgreSQL temporal con red interna, sin puertos publicados ni trabajador WhatsApp. Las unitarias usaron dobles de persistencia y conexión centinela local. Los originales y hashes de las pruebas, el estado final de Git y la verificación de limpieza se conservan en `verificacion-final/`. Los logs originales de aceptación están copiados y saneados en los directorios diagnosticos de cada evidencia.
