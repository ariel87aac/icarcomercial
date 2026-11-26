Se presentan las salidas conservadas y su procedencia. La correspondencia individual y sus límites se documentan en `casos-5.2.csv`; no se equiparan las comprobaciones históricas con todos los casos de la iteración.

**Figura [n]. Salida de la suite iteration-four.**

[Texto para captura](E01-iteration-four/captura.txt).

*Fuente: [E01-iteration-four/salida.log](E01-iteration-four/salida.log), commit fbad7a8, 2026-11-22.*

Se registraron 12 aprobadas, 1 fallidas; ejecución interrumpida. Casos relacionados: CP-55, CP-56, CP-57, CP-58, CP-59, CP-64, CP-66, CP-67, CP-70, CP-73, CP-74, CP-75, CP-77, CP-78, CP-79, CP-80. La relación incluye escenarios parciales o bloqueados y no implica su aprobación. El log completo se conserva para Anexo [X].

**Cobertura.**

| Módulo | Líneas | Ramas | Funciones |
|---|---|---|---|
| preparacion | 0.83% (2/240) | 0.0% (0/141) | 2.98% (2/67) |
| distribucion | 28.07% (256/912) | 27.21% (172/632) | 31.71% (72/227) |
| resumen | 0.0% (0/54) | 0.0% (0/34) | 0.0% (0/10) |

[Detalle de cobertura y fuente](cobertura/resumen.md). La medición corresponde a unitarias del backend y no incluye aceptación HTTP ni frontend.

El [flujo unificado transversal](../transversal/flujo-unificado/resumen.md) se registra una sola vez; esta ejecución se interrumpió al crear la ruta y no acredita WF-07 a WF-22.
