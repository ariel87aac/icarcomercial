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

## PDF de planificación por orden de producción

Los formatos «Total de productos» y «Orden por áreas», disponibles desde Imprimir
en una orden, usan carta vertical (612 × 792 pt) y columnas ajustadas a los 548 pt
imprimibles. Conservan la información y cantidades de la orden. La tabla usa
texto de 7,5 pt y permite filas de varias líneas para descripciones extensas.

«Orden por áreas» comienza cada área en una página nueva y presenta su nombre
en mayúsculas, centrado y en negrita de 22 pt antes de la tabla. La identificación
se repite en las páginas de continuación. El formato se solicita con las opciones
`pdfGroupHeading: 'centered'` y `pdfTableFontSize`; los demás consumidores conservan
su composición y tamaños anteriores.

Para revisar ambos modelos, textos largos, decimales, continuación, área sin
asignar y salida vacía del generador, ejecutar después de compilar el backend:
`node backend/scripts/planning-report-previews.mjs`. Las muestras ficticias quedan
en `output/pdf/planificacion/` y no consultan la base de datos.

## Reporte por OP con fechas de producción

El reporte de Órdenes de producción → Reportes → Por orden de producción utiliza
carta vertical y muestra creación y cierre de la OP, inicio y finalización de cada
detalle. Pantalla, PDF y Excel presentan las horas de Bolivia (`America/La_Paz`).
La finalización del producto prioriza `entregas_produccion.entregado_at` de la
entrega final; conserva `concluido_at` como respaldo histórico cuando no existe
esa entrega. No utiliza la recepción de Almacén como fin de fabricación. Los
detalles cancelados muestran «No aplica» en fin de producción, aunque su cierre
operativo tenga fecha; la cancelación de la OP se presenta por separado.

Sin fecha registrada, un producto pendiente muestra «Sin iniciar»/«Pendiente» y
uno ya completado muestra «Sin registro». No se crean fechas históricas. La
identidad de cada fila corresponde al detalle, por lo que un producto repetido
en la OP conserva sus registros independientes.

«Tiempo total de producción» resta el inicio a la finalización del producto y
se muestra en horas acumuladas, minutos y segundos (`HH:mm:ss`), incluso cuando
supera 24 horas. Es tiempo transcurrido e incluye pausas. Los pendientes y
cancelados no muestran una duración calculada; si faltan fechas históricas se
indica «Sin registro», y si el fin precede al inicio, «Revisar fechas». Excel
guarda una duración numérica con formato `[h]:mm:ss`, apta para ordenar y sumar.

El PDF agrupa nombre, presentación y categoría en una columna e incluye la unidad
en las cantidades. Excel conserva columnas separadas y fechas nativas ordenables
con la hora civil de Bolivia. La metadata opcional del generador coloca las fechas
de la OP sobre la tabla. Los reportes sin metadata mantienen la distribución anterior.
Las muestras se generan sin base de datos con `node backend/scripts/order-report-previews.mjs`
después de compilar el backend, en `output/pdf/reporte-op/`.

## Reporte diario de producción en vertical

El reporte diario utiliza el mismo perfil carta vertical que el reporte por OP:
texto de 7,5 pt, grupos por área y 548 pt de ancho imprimible. En PDF reúne
producto, presentación y categoría, y muestra la unidad junto a la cantidad.
Conserva las entregas, cantidades y horario de primera/última entrega del día
en Bolivia. Ese intervalo representa entregas; no se interpreta como duración
de fabricación. Excel conserva sus ocho columnas y cantidades numéricas.
Los filtros, permisos, consulta diaria y auditoría mantienen su comportamiento.

Después de compilar el backend, `node backend/scripts/daily-report-previews.mjs`
genera muestras ficticias de una página, varias páginas y sin resultados en
`output/pdf/produccion-diaria/`, sin consultar la base de datos.

## Existencias actuales de Almacén

Almacén → Existencias ofrece «Reporte PDF» en carta vertical. Consulta todos los
saldos que coinciden con la búsqueda, categoría y línea seleccionadas, sin el
límite de 100 filas de la pantalla. Incluye las presentaciones con cantidad física
o reservas; no agrega productos sin saldo. Muestra código, producto, presentación,
categoría, línea, unidad, físico, reservado, disponible y faltante. Disponible es
físico menos reservado y conserva valores negativos; faltante es la parte negativa
del disponible expresada en positivo. Las cantidades mantienen hasta seis decimales.

El documento identifica usuario, fecha y hora de Bolivia, filtros y cantidades de
productos/presentaciones. No suma cantidades de unidades diferentes. Usa el generador
compartido en blanco y negro, cabeceras repetidas y paginación. La exportación exige
`inventory.read` y registra `EXPORTAR_EXISTENCIAS` en auditoría. No modifica saldos.
Después de compilar, `node backend/scripts/stock-report-previews.mjs` genera muestras
ficticias, vacías y de varias páginas en `output/pdf/existencias/`.

## Recepciones: entregas de Producción y retornos de recorrido

Almacén → Recepciones ofrece dos PDF carta vertical con Desde/Hasta. El valor
inicial es el mes en curso hasta hoy en Bolivia. Incluyen pendientes y recibidos,
sin paginación de consulta; las listas operativas inferiores conservan únicamente
los pendientes. El rango incluye ambos días completos en `America/La_Paz`:
Producción filtra `entregado_at` y retornos `creado_at`, no la fecha del recorrido
ni la fecha posterior de recepción. La interfaz y los PDF explican este criterio.

Los documentos muestran OP/área o RET/ruta/zona/vehículo, producto, presentación,
unidad, cantidad entregada/retornada, recibida y diferencia (recibido menos enviado),
fechas y responsables de registro/recepción, estado y observaciones. Un pendiente
no muestra recibido cero ni diferencia; un cero confirmado sí se conserva. Los
conteos son por entrega u orden de retorno, no por producto, y no se suman unidades
diferentes. Las observaciones usan filas independientes para conservar textos largos.

Los endpoints exigen respectivamente `production.receipts.read` e
`inventory.returns.read` y auditan cada exportación exitosa. No modifican recepciones,
existencias ni recorridos. Los rangos vacíos producen un PDF con el aviso correspondiente;
las fechas inexistentes o invertidas se rechazan. No se requieren migraciones.
Después de compilar, `node backend/scripts/receipt-report-previews.mjs` genera ejemplos
ficticios, vacíos y extensos de ambos reportes en `output/pdf/recepciones/`.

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

## Reporte del reparto por ruta

El botón **Reporte de reparto** está disponible al cerrar el recorrido, en la
liquidación operativa y en el detalle de la ruta. La tabla de Rutas ofrece
**PDF reparto** para rutas en reparto, finalizadas y liquidadas; el filtro
**Estado: Liquidada** permite volver a descargar el mismo documento.

El PDF usa carta vertical y el generador compartido, con una sola fila por pedido
en orden de visita y tres columnas: **N.º de pedido**, **Hora de visita** y
**Estado** (Completo, Parcial, No entregado o Pendiente). La hora corresponde al
registro real de la visita en Bolivia; si ocurrió en otra fecha distinta a la
programada, esa fecha acompaña la hora. Una visita pendiente muestra un guion.
La cabecera conserva la ruta, fecha y estado, y el pie indica autor y generación.
No incluye clientes, productos, cantidades ni observaciones detalladas; un
recorrido aún no liquidado se identifica como preliminar.

`GET /distribution-routes/:id/report` exige `distribution.routes.read`.
`GET /distribution-routes/assigned/:id/report` exige
`distribution.routes.assigned.read` y respeta el alcance de rutas asignadas,
con el mismo acceso global de Administrador y Comercialización que Repartos
activos. Cada exportación exitosa se audita. El reporte no liquida rutas ni
modifica visitas, devoluciones, existencias o notificaciones. No requiere migración.

Después de compilar el backend, `node backend/scripts/route-report-previews.mjs`
genera ejemplos ficticios (liquidado, preliminar, sin pedidos y varias páginas)
en `output/pdf/reparto-ruta-simple/`.
