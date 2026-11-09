# Identidad y fuentes

Rutas desde la raíz; confirmar valores en código antes de editar, evitando una segunda implementación del tema.

| Fuente | Contenido |
| --- | --- |
| `frontend/src/styles.scss` | Variables globales, controles, tablas, diálogos y flujo operativo. |
| `frontend/src/app/aplicacion.config.ts` | `IcarPreset`, basado en Aura; escala primaria PrimeNG. |
| `frontend/src/app/aplicacion.component.scss` | Login, sidebar, cabecera, tarjetas, filtros y formularios. |
| `frontend/src/app/modulos/pedidos/dominio/order-workflow.ts` | Etiquetas, colores y departamentos operativos. |
| `frontend/src/app/modulos/productos/presentacion/paginas/catalogo/commercial-catalog.component.scss` | Catálogo comercial. |
| `frontend/src/app/modulos/distribucion/presentacion/paginas/gestion/distribution.component.scss` | Variante operativa y móvil de distribución. |

## Tokens existentes
- Marca: `--brand-950: #00245a`, `--brand-900: #003f7d`, `--brand-700: #0065a8`, `--brand-500: #0789cf`.
- Acentos: `--accent: #ed1c24`, `--gold: #a79d5b`, `--sky: #20a9e0`.
- Superficies/texto: `--canvas: #f3f7fb`, `--text: #15263b`, `--text-muted: #68798c`, `--surface-border`.
- Controles: principal `#087bc1`, hover `#0065a8`, activo `#005187`; no confundir escala de controles con escala de marca.
- Fuente declarada: Inter con alternativas del sistema; no asumir una fuente descargada.
- El shell también usa colores locales, como `#f5f4f1`; conservarlos en su contexto.

Consultar `.page-toolbar`, `.table-card`, `.filter-bar`, `.metric-grid`, `.form-grid` y `.dialog-footer` en el componente raíz, comprobando alcance de estilos.
Los puntos de corte del shell incluyen 1180, 850 y 620 px; otros módulos tienen cortes propios. No reemplazarlos todos incidentalmente.
