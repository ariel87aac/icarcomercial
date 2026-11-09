# Generadores existentes

Rutas desde la raíz.

| Fuente | Función |
| --- | --- |
| `backend/src/compartido/reportes/icar-report.types.ts` | Contrato compartido de columnas, filas, métricas y valores. |
| `backend/src/compartido/reportes/icar-pdf-report.ts` | Base PDF carta blanco y negro con PDFKit; `ink-saving` por defecto. |
| `backend/src/compartido/reportes/icar-report-theme.ts` | Identidad, fuentes, paletas y perfiles de papel compartidos. |
| `backend/src/compartido/reportes/icar-thermal-ticket.ts` | Plantilla compartida del ticket térmico de 80 mm. |
| `backend/src/compartido/reportes/icar-xlsx-report.ts` | Excel corporativo con ExcelJS. |
| `backend/src/compartido/reportes/icar-report.spec.ts` | Pruebas del generador. |
| `backend/src/modulos/produccion/reportes/` | Planificación, órdenes y reportes de producción. |
| `backend/src/modulos/distribucion/reportes/vehicle-dispatch-report.ts` | Despachos. |
| `backend/src/modulos/distribucion/reportes/thermal-delivery-ticket.ts` | Construcción del modelo de entrega y reexportación del renderer térmico. |
| `backend/src/modulos/ventas-cobranzas/sale-voucher-report.ts` | Comprobante comercial. |

Carta: fondo blanco sin rellenos, texto negro, líneas finas y marca tipográfica ICAR. Omitir `pdfStyle` usa `ink-saving`; `corporate` es una alternativa explícita, no la base. No cambiar el ticket térmico ni Excel por aplicar ajustes a carta.

Paleta alternativa corporativa y Excel: azul `#07599C`, azul oscuro `#063B79`, azul claro `#EAF4FB`, rojo `#E42420`, bordes `#D7E1E8`. Confirmar en código.
PDF usa Helvetica y Excel Arial; no imponer Inter. Excel formatea generación con `es-BO` y `America/La_Paz`; distinguir instantes de fechas de calendario.
`IcarReportCellValue` separa `display` de `excel`; `IcarReportColumn` define ancho, alineación y formato numérico Excel.
Al cambiar columnas, revisar suma de anchos PDF y celdas combinadas/metadatos Excel. No asumir que cualquier cantidad encaja.
Los permisos y filtros pertenecen al servicio exportador; el renderer no reemplaza control de acceso.

Muestras sin base de datos: compilar backend y ejecutar `node backend/scripts/report-previews.mjs` desde la raíz. Revisar carta vertical, horizontal, vacío y ticket. Guía: `docs/formato-reportes.md`.
