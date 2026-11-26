Se presentan las salidas conservadas y su procedencia. La correspondencia individual y sus límites se documentan en `casos-5.2.csv`; no se equiparan las comprobaciones históricas con todos los casos de la iteración.

**Figura [n]. Salida de la suite production.**

[Texto para captura](E01-production/captura.txt).

*Fuente: [E01-production/salida.log](E01-production/salida.log), commit fbad7a8, 2026-11-22.*

Se registraron 27 aprobadas, 0 fallidas. Casos relacionados: CP-33, CP-34, CP-35, CP-36, CP-37, CP-38, CP-39, CP-40, CP-41, CP-42, CP-43, CP-44, CP-46, CP-47, CP-48, CP-49, CP-51, CP-52, CP-53. La relación incluye escenarios parciales o bloqueados y no implica su aprobación. El log completo se conserva para Anexo [X].

**Figura [n]. Salida de la suite production-plant.**

[Texto para captura](E02-production-plant/captura.txt).

*Fuente: [E02-production-plant/salida.log](E02-production-plant/salida.log), commit fbad7a8, 2026-11-22.*

Se registraron 12 aprobadas, 0 fallidas. Casos relacionados: CP-50, CP-54. La relación incluye escenarios parciales o bloqueados y no implica su aprobación. El log completo se conserva para Anexo [X].

**Figura [n]. Salida de la suite production-scope.**

[Texto para captura](E03-production-scope/captura.txt).

*Fuente: [E03-production-scope/salida.log](E03-production-scope/salida.log), commit fbad7a8, 2026-11-22.*

Se registraron Aprobada; el ejecutor no informa recuento de comprobaciones. Casos relacionados: CP-45. La relación incluye escenarios parciales o bloqueados y no implica su aprobación. El log completo se conserva para Anexo [X].

**Figura [n]. Salida de la suite stock-requests.**

[Texto para captura](E04-stock-requests/captura.txt).

*Fuente: [E04-stock-requests/salida.log](E04-stock-requests/salida.log), commit fbad7a8, 2026-11-22.*

Se registraron 6 aprobadas, 0 fallidas. Casos relacionados: matriz complementaria; consultar resumen de alcance. La relación incluye escenarios parciales o bloqueados y no implica su aprobación. El log completo se conserva para Anexo [X].

**Figura [n]. Salida de la suite Arquitectura y composición de Producción.**

[Texto para captura](E06-arquitectura/captura.txt).

*Fuente: [E06-arquitectura/salida.log](E06-arquitectura/salida.log), commit fbad7a8, 2026-11-22.*

Se registraron 10 aprobadas, 0 fallidas, 0 omitidas. Casos relacionados: matriz complementaria; consultar resumen de alcance. La relación incluye escenarios parciales o bloqueados y no implica su aprobación. El log completo se conserva para Anexo [X].

**Cobertura.**

| Módulo | Líneas | Ramas | Funciones |
|---|---|---|---|
| produccion | 27.13% (314/1157) | 24.37% (167/685) | 35.75% (128/358) |

[Detalle de cobertura y fuente](cobertura/resumen.md). La medición corresponde a unitarias del backend y no incluye aceptación HTTP ni frontend.

El [flujo unificado actualizado](../revisiones/vehicle-dispatch-2026-11-22/R2/TR-WF/resumen.md) aprobó WF-01 a WF-22 en una nueva ejecución; su salida inicial fallida permanece conservada.
