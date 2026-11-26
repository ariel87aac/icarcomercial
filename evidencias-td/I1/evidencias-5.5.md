Se presentan las salidas conservadas y su procedencia. La correspondencia individual y sus límites se documentan en `casos-5.2.csv`; no se equiparan las comprobaciones históricas con todos los casos de la iteración.

**Figura [n]. Salida de la suite admin-recovery.**

[Texto para captura](E01-admin-recovery/captura.txt).

*Fuente: [E01-admin-recovery/salida.log](E01-admin-recovery/salida.log), commit fbad7a8, 2026-11-22.*

Se registraron 9 aprobadas, 0 fallidas. Casos relacionados: matriz complementaria; consultar resumen de alcance. La relación incluye escenarios parciales o bloqueados y no implica su aprobación. El log completo se conserva para Anexo [X].

**Figura [n]. Salida de la suite Domicilios: pruebas unitarias específicas.**

[Texto para captura](E02-domicilios/captura.txt).

*Fuente: [E02-domicilios/salida.log](E02-domicilios/salida.log), commit fbad7a8, 2026-11-22.*

Se registraron 3 aprobadas, 0 fallidas, 0 omitidas. Casos relacionados: matriz complementaria; consultar resumen de alcance. La relación incluye escenarios parciales o bloqueados y no implica su aprobación. El log completo se conserva para Anexo [X].

**Figura [n]. Salida de la suite iteration-one.**

[Texto para captura](E03-iteration-one/captura.txt).

*Fuente: [E03-iteration-one/salida.log](E03-iteration-one/salida.log), commit fbad7a8, 2026-11-22.*

Se registraron 22 aprobadas, 0 fallidas. Casos relacionados: CP-01, CP-02, CP-03, CP-04, CP-05, CP-06, CP-07, CP-08, CP-09, CP-10, CP-11, CP-12. La relación incluye escenarios parciales o bloqueados y no implica su aprobación. El log completo se conserva para Anexo [X].

**Figura [n]. Salida de la suite Seguridad, clientes, zonas y administrador.**

[Texto para captura](E04-unitarias/captura.txt).

*Fuente: [E04-unitarias/salida.log](E04-unitarias/salida.log), commit fbad7a8, 2026-11-22.*

Se registraron 19 aprobadas, 0 fallidas, 0 omitidas. Casos relacionados: matriz complementaria; consultar resumen de alcance. La relación incluye escenarios parciales o bloqueados y no implica su aprobación. El log completo se conserva para Anexo [X].

**Cobertura.**

| Módulo | Líneas | Ramas | Funciones |
|---|---|---|---|
| seguridad | 1.72% (5/290) | 0.45% (1/220) | 3.12% (3/96) |
| clientes | 23.14% (50/216) | 22.17% (55/248) | 20.45% (9/44) |
| zonas-reparto | 41.33% (31/75) | 22.38% (15/67) | 33.33% (6/18) |

[Detalle de cobertura y fuente](cobertura/resumen.md). La medición corresponde a unitarias del backend y no incluye aceptación HTTP ni frontend.
