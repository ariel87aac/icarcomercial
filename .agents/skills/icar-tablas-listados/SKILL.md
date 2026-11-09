---
name: icar-tablas-listados
description: "Crear o modificar tablas y listados ICAR preservando encabezados, densidad, filtros, acciones, paginación y variantes administrativas, de producción y kardex."
---

# Tablas y listados ICAR

Leer `AGENTS.md`; rutas de código relativas a la raíz. Consultar [variantes existentes](references/variantes.md).

1. Identificar la tabla comparable y conservar la variante de la pantalla. Revisar plantilla, CSS, consulta y metadatos de paginación conjuntamente.
2. Determinar qué filtros, ordenación y paginación ocurren en servidor y cuáles en memoria. No paginar otra vez en cliente una página del servidor.
3. Mantener encabezados, espaciado, códigos, unidades, precisión, alineación y columna de acciones. Preservar identidad `dataKey`, expansión y selección cuando existan.
4. Reutilizar etiquetas y estilos de estado desde `frontend/src/app/modulos/pedidos/dominio/order-workflow.ts` cuando se represente el flujo del pedido.
5. Conservar contratos de página/límite/total y tamaños de página propios. Revisar reinicio de página al filtrar y recargas sin solicitudes duplicadas.
6. Mantener carga, vacío y errores; actualizar `colspan` al cambiar columnas. Dar nombre accesible a acciones con solo iconos y conservar permisos.
7. Verificar filtros, paginación, expansión y acciones modificadas; revisar scroll y textos largos en móvil. Compilar frontend si cambia código.

No convertir tablas HTML especializadas a PrimeNG ni uniformar todos los listados incidentalmente. Verificar el alcance real de las clases compartidas antes de reutilizarlas.
