---
name: icar-reportes-documentos
description: "Crear o modificar reportes PDF y Excel, comprobantes y tickets generados por ICAR, preservando generadores y formatos existentes. No aplica a documentos independientes del sistema."
---

# Reportes de la aplicación ICAR

Leer `AGENTS.md`; rutas de código relativas a la raíz. Consultar [generadores y variantes](references/generadores.md).

1. Identificar formato, servicio, permisos, filtros y modelo. Reutilizar el generador correspondiente, manteniendo separados consulta, modelo y renderizado.
2. Utilizar `IcarReportOptions` cuando encaje; conservar los modelos especializados de tickets y comprobantes.
3. Usar como base carta el perfil predeterminado `ink-saving`: fondo blanco, texto negro y líneas finas, sin rellenos en cabecera, métricas, grupos ni filas. Conservar la identificación tipográfica ICAR, encabezado, código, filtros, métricas, columnas, totales, autor y fecha. No imponer la paleta del frontend ni activar `corporate` salvo solicitud explícita.
4. Conservar snapshots comerciales: no reconstruir un comprobante histórico con precios actuales del catálogo.
5. En Excel, mantener tipos numéricos/fechas, formatos, anchos, congelación e impresión. No convertir valores a texto solo para imitar PDF.
6. En PDF, revisar anchos, saltos, encabezados repetidos y pie. Usar las plantillas compartidas; modificar colores y fuentes en `icar-report-theme.ts`, no duplicarlos por módulo. Preservar el diseño y ancho de 80 mm de los tickets térmicos al cambiar carta.
7. Generar ejemplos ficticios con vacío, textos largos, decimales y varias páginas. Ejecutar pruebas pertinentes y abrir/renderizar resultados para verificar legibilidad. Declarar cuando la inspección visual no pudo realizarse.

Un cambio al generador compartido requiere revisar los consumidores afectados. Tests de contenido no acreditan apariencia. No cambiar autorización de exportación como efecto secundario.
