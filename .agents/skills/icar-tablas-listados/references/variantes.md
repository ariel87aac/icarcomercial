# Variantes de tablas

Rutas desde la raíz. Los estilos locales pueden sobrescribir la base; confirmar el resultado renderizado.

## Administración
Fuentes: `frontend/src/styles.scss`, `frontend/src/app/aplicacion.component.scss` y `frontend/src/app/aplicacion.component.html`.
Base PrimeNG: ancho mínimo 68rem; cabecera `#f7fafc`, texto `#5f7285`, 0.64rem, peso 850, mayúsculas y padding 0.8rem 1rem. Celdas: `#24384e`, 0.73rem y padding 0.85rem 1rem.
`.table-card` tiene superficie blanca y radio 1rem. Clases: `.primary-cell`, `.stacked-cell`, `.entity-code`, `.actions-cell`, `.row-actions`, `.empty-state`.
Usuarios/clientes tienen navegación de páginas propia. Roles tiene expansión por `id` y paginación local con opciones 15/25/50. No imponer una estrategia única.

## Producción
Fuente: `frontend/src/app/modulos/produccion/presentacion/paginas/planta/production-tracking.component.html`; estilos `production-tracking.estructura.css`, `production-tracking.resumen.css` y `production-tracking.detalle.css` en el mismo directorio.
Planta usa carga lazy y opciones 30/60/90; preservar sus eventos y detalle operativo.

## Distribución
Fuente: `frontend/src/app/modulos/distribucion/presentacion/paginas/gestion/distribution.component.html` y SCSS asociado.
Hay paginadores separados con metadatos del servidor y opciones 25/50/100, además de variantes `mobile-data-table`. Mantener cada consulta y total.

## Kardex
Fuentes: `frontend/src/app/modulos/almacen/presentacion/paginas/kardex/inventory-kardex.component.html` y CSS asociado.
Tabla HTML con scroll y mínimo 68rem; cabecera azul `var(--brand-700)` con texto blanco. Celdas de 0.66rem, cantidades a la derecha y dígitos tabulares. Entradas y salidas tienen colores propios. Conservar saldo, unidades y contexto de producto.
