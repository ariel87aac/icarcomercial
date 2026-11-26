Se registró una nueva ejecución de I4 con el contrato vigente de despacho. Las evidencias iniciales y el intento intermedio se conservan separados de la ejecución aprobada.

**Figura [n]. Salida de I4 con despacho de vehículo.**

[Texto para captura](../revisiones/vehicle-dispatch-2026-11-22/R2/I4-E01/captura.txt).

*Fuente: [revisiones/vehicle-dispatch-2026-11-22/R2/I4-E01/salida.log](../revisiones/vehicle-dispatch-2026-11-22/R2/I4-E01/salida.log), commit base fbad7a8 con cambios sin commit, 2026-11-22T18:01:34-04:00.*

Se registraron 47 comprobaciones aprobadas y ninguna fallida. Se conservaron los identificadores previos y se añadió DV-CONTRATO; los cambios de custodia se detallan en el resumen. Los casos CP y sus límites figuran en casos-5.2.csv.

[Salida inicial fallida](E01-iteration-four/salida.log) · [Intento intermedio](../revisiones/vehicle-dispatch-2026-11-22/R1/I4-E01/resumen.md) · [Regresión transversal](../transversal/regresion-backend/resumen.md).

**Cobertura.**

| Módulo | Líneas | Ramas | Funciones |
|---|---|---|---|
| preparacion | 0.83% (2/240) | 0.0% (0/141) | 2.98% (2/67) |
| distribucion | 28.07% (256/912) | 27.21% (172/632) | 31.71% (72/227) |
| resumen | 0.0% (0/54) | 0.0% (0/34) | 0.0% (0/10) |

[Detalle de cobertura y fuente](cobertura/resumen.md). La medición corresponde a unitarias del backend y no incluye aceptación HTTP ni frontend.

El [flujo unificado actualizado](../revisiones/vehicle-dispatch-2026-11-22/R2/TR-WF/resumen.md) aprobó WF-01 a WF-22 y se contabiliza una sola vez.
