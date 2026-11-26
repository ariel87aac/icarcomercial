Se presentan las salidas conservadas y su procedencia. La correspondencia individual y sus límites se documentan en `casos-5.2.csv`; no se equiparan las comprobaciones históricas con todos los casos de la iteración.

**Figura [n]. Salida de la suite iteration-five.**

[Texto para captura](E01-iteration-five/captura.txt).

*Fuente: [E01-iteration-five/salida.log](E01-iteration-five/salida.log), commit fbad7a8, 2026-11-22.*

Se registraron 9 aprobadas, 0 fallidas. Casos relacionados: CP-81, CP-82, CP-83, CP-85, CP-86, CP-102. La relación incluye escenarios parciales o bloqueados y no implica su aprobación. El log completo se conserva para Anexo [X].

**Figura [n]. Salida de la suite Adaptador, cola y configuración de mensajería simulados.**

[Texto para captura](E02-unitarias/captura.txt).

*Fuente: [E02-unitarias/salida.log](E02-unitarias/salida.log), commit fbad7a8, 2026-11-22.*

Se registraron 24 aprobadas, 0 fallidas, 0 omitidas. Casos relacionados: matriz complementaria; consultar resumen de alcance. La relación incluye escenarios parciales o bloqueados y no implica su aprobación. El log completo se conserva para Anexo [X].

**Cobertura.**

| Módulo | Líneas | Ramas | Funciones |
|---|---|---|---|
| seguimiento-mensajeria | 28.34% (159/561) | 23.36% (100/428) | 27.4% (37/135) |

[Detalle de cobertura y fuente](cobertura/resumen.md). La medición corresponde a unitarias del backend y no incluye aceptación HTTP ni frontend.

El [flujo unificado actualizado](../revisiones/vehicle-dispatch-2026-11-22/R2/TR-WF/resumen.md) aprobó WF-01 a WF-22 en una nueva ejecución; su salida inicial fallida permanece conservada.
