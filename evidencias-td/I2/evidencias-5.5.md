Se presentan las salidas conservadas y su procedencia. La correspondencia individual y sus límites se documentan en `casos-5.2.csv`; no se equiparan las comprobaciones históricas con todos los casos de la iteración.

**Figura [n]. Salida de la suite orders.**

[Texto para captura](E01-orders/captura.txt).

*Fuente: [E01-orders/salida.log](E01-orders/salida.log), commit fbad7a8, 2026-11-22.*

Se registraron 47 aprobadas, 0 fallidas. Casos relacionados: CP-13, CP-14, CP-15, CP-16, CP-17, CP-18, CP-19, CP-20, CP-21, CP-22, CP-23, CP-24, CP-25, CP-26, CP-27, CP-28, CP-29, CP-30, CP-31, CP-32. La relación incluye escenarios parciales o bloqueados y no implica su aprobación. El log completo se conserva para Anexo [X].

**Figura [n]. Salida de la suite Pedidos, precios, validación e inventario.**

[Texto para captura](E02-unitarias/captura.txt).

*Fuente: [E02-unitarias/salida.log](E02-unitarias/salida.log), commit fbad7a8, 2026-11-22.*

Se registraron 68 aprobadas, 0 fallidas, 0 omitidas. Casos relacionados: matriz complementaria; consultar resumen de alcance. La relación incluye escenarios parciales o bloqueados y no implica su aprobación. El log completo se conserva para Anexo [X].

**Cobertura.**

| Módulo | Líneas | Ramas | Funciones |
|---|---|---|---|
| productos | 0.0% (0/350) | 0.0% (0/261) | 0.0% (0/103) |
| pedidos | 58.97% (322/546) | 50.65% (116/229) | 53.14% (93/175) |
| almacen | 5.12% (14/273) | 3.1% (5/161) | 8.53% (7/82) |

[Detalle de cobertura y fuente](cobertura/resumen.md). La medición corresponde a unitarias del backend y no incluye aceptación HTTP ni frontend.

El [flujo unificado actualizado](../revisiones/vehicle-dispatch-2026-11-22/R2/TR-WF/resumen.md) aprobó WF-01 a WF-22 en una nueva ejecución; su salida inicial fallida permanece conservada.
