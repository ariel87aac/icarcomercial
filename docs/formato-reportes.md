# Formatos reutilizables de reportes ICAR

## Fuente de formato

`backend/src/compartido/reportes/icar-report-theme.ts` concentra la identidad,
las fuentes, la paleta PDF/Excel, el margen carta y el perfil térmico de 80 mm.
Los cambios se aplican a los documentos generados después de recompilar y
reiniciar el backend; los PDF descargados anteriormente no cambian.

| Formato | Plantilla compartida | Responsabilidad |
| --- | --- | --- |
| Carta, vertical u horizontal | `backend/src/compartido/reportes/icar-pdf-report.ts` | Encabezados, métricas, tabla, grupos, paginación y pie. |
| Térmico 80 mm | `backend/src/compartido/reportes/icar-thermal-ticket.ts` | Cabecera monocromática, campos, productos, importes, firma y altura variable. |
| Excel | `backend/src/compartido/reportes/icar-xlsx-report.ts` | Hoja, estilos, tipos de celdas, impresión y encabezados. |

La composición y los tamaños de texto se modifican en la plantilla de cada
formato. Las columnas, filtros, métricas y datos pertenecen al modelo de cada
reporte: no todos los documentos tienen el mismo contenido. Al cambiar márgenes
carta, revisar que la suma de anchos de columnas quepa en el área imprimible.
El perfil térmico permanece monocromático aunque se modifique la paleta carta.
PDF usa Helvetica y Excel Arial, configuradas en el tema.

## Consumidores verificados

La plantilla carta es usada por producción diaria, planificación, órdenes de
producción, despachos, kardex, comprobantes de venta, recibos de cobro, estados
de cuenta y reportes comerciales. El ticket es usado por Distribución para
notas previas, entregas completas/parciales y pedidos no entregados.

`modulos/distribucion/reportes/thermal-delivery-ticket.ts` conserva la construcción
del modelo desde las entidades y reexporta la función y los tipos compartidos
para mantener compatibles sus consumidores. El renderer compartido no importa
entidades ni servicios de negocio.

`modulos/ventas-cobranzas/simple-pdf.ts` es un generador antiguo sin consumidores
en el backend revisado; no usarlo para nuevos reportes. Su tamaño 612 × 842 pt
no corresponde a carta. Se conserva fuera de esta refactorización.

## Muestras y mantenimiento

Desde la raíz, ejecutar:

```sh
npm --prefix backend run build
node backend/scripts/report-previews.mjs
```

Genera en `output/pdf/` cuatro muestras con datos ficticios: carta vertical,
carta horizontal de varias páginas con texto largo y decimales, carta sin
resultados y ticket de 80 mm con devolución parcial. Usa las funciones reales,
sin conexión a PostgreSQL. El comprobante de venta utiliza la fecha de generación
actual, tal como hace el sistema. Los archivos generados no se versionan.

Existe la skill `.agents/skills/icar-reportes-documentos/SKILL.md` y su referencia
`references/generadores.md`. Aplicarla para cambios futuros; centralizar estilos
en el tema y reutilizar las plantillas, conservando snapshots, permisos y modelos.
Ejecutar `npm --prefix backend run calidad` y revisar visualmente las muestras.
La inspección del PDF no sustituye una prueba física de la impresora térmica.

## Base carta para impresión en blanco y negro

El perfil predeterminado `IcarReportOptions.pdfStyle: 'ink-saving'` genera documentos sin fondos ni
rellenos en encabezados, métricas, grupos o filas. Usa texto negro y líneas finas.
La identificación de marca es tipográfica (ICAR), evitando el rectángulo azul del
logo fotográfico; el nombre completo de la empresa acompaña la cabecera.
Conserva datos, columnas, orientaciones, paginación y pies del generador común.
La paleta se define en `ICAR_INK_SAVING_COLORS` del tema compartido.

Omitir `pdfStyle` aplica blanco y negro a todos los consumidores del generador
carta. `corporate` permite solicitar explícitamente la alternativa anterior a
color. El ticket de 80 mm conserva su plantilla y Excel su formato existente.
Para reproducir las muestras, compilar el backend y ejecutar
`node backend/scripts/report-ink-saving-previews.mjs` desde la raíz.
Los tres PDF quedan en `output/pdf/propuesta-carta/`.
