Se presentan las salidas conservadas y su procedencia. La correspondencia individual y sus límites se documentan en `casos-5.2.csv`; no se equiparan las comprobaciones históricas con todos los casos de la iteración.

**Figura [n]. Salida de la suite iteration-six.**

[Texto para captura](E01-iteration-six/captura.txt).

*Fuente: [E01-iteration-six/salida.log](E01-iteration-six/salida.log), commit fbad7a8, 2026-11-22.*

Se registraron 19 aprobadas, 0 fallidas. Casos relacionados: CP-109, CP-113, CP-114, CP-117, CP-120, CP-124, CP-127, CP-129, CP-130, CP-131, CP-133. La relación incluye escenarios parciales o bloqueados y no implica su aprobación. El log completo se conserva para Anexo [X].

**Figura [n]. Salida de la suite Cálculos y documentos de ventas y cobranzas.**

[Texto para captura](E02-unitarias/captura.txt).

*Fuente: [E02-unitarias/salida.log](E02-unitarias/salida.log), commit fbad7a8, 2026-11-22.*

Se registraron 10 aprobadas, 0 fallidas, 0 omitidas. Casos relacionados: matriz complementaria; consultar resumen de alcance. La relación incluye escenarios parciales o bloqueados y no implica su aprobación. El log completo se conserva para Anexo [X].

**Cobertura.**

| Módulo | Líneas | Ramas | Funciones |
|---|---|---|---|
| ventas-cobranzas | 15.38% (90/585) | 16.92% (66/390) | 25.9% (43/166) |

[Detalle de cobertura y fuente](cobertura/resumen.md). La medición corresponde a unitarias del backend y no incluye aceptación HTTP ni frontend.

La [repetición de I4](../revisiones/vehicle-dispatch-2026-11-22/R2/I4-E01/resumen.md) aporta evidencia de venta automática desde entrega completa y parcial y de vencimientos contado/crédito (CP-107, CP-110 y CP-112). No reemplaza las pruebas de cobros pendientes.
