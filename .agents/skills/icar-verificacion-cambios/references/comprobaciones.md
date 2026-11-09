# Comprobaciones según alcance

Comandos desde la raíz; comprobar manifiestos vigentes antes de usarlos.

| Cambio | Control |
| --- | --- |
| Documentación/skills | Referencias, coherencia, frontmatter y diff; no compilar aplicaciones sin cambios de código. |
| Frontend | `npm --prefix frontend run calidad` e interacción/apariencia afectadas. |
| Backend | `npm --prefix backend run calidad` y aceptación adicional según riesgo. |
| Tamaño | `node scripts/verificar-tamano-archivos.mjs`; excluye migraciones. |
| Arquitectura | Pruebas de composición/imports pertinentes, tipos y compilación. |
| Reportes | Pruebas de generador/consumidores más generación e inspección de artefactos. |
| Transacciones | Suite aislada adecuada y comprobaciones de rollback/concurrencia. |

`calidad` backend incluye tamaño, build, typecheck, Vitest y pruebas de recuperación de administrador. No confundir `test:seed:admin` con `seed:admin`, que es una operación de recuperación.
`calidad` frontend incluye tamaño y build. El manifiesto revisado no tiene comando de pruebas de interfaz; no inventarlo ni declarar verificación visual por compilar.

## Aceptación aislada
Fuente: `backend/scripts/orders-isolated.acceptance.mjs`.
Ejemplo: `npm --prefix backend run test:acceptance:isolated -- orders`.
Una suite por ejecución: `orders`, `workflow`, `admin-recovery`, `production`, `production-plant`, `production-scope`, `stock-requests`.
Elegir `orders` para pedidos; `workflow` para flujo entre módulos; `production` para producción; `production-plant` para entrega/recepción; `production-scope` para áreas; `stock-requests` para solicitudes.
Requiere Docker e imágenes compatibles. Comprueba dependencias, compila fuentes actuales y crea red/contenedores/base temporales sin publicar puertos, con notificaciones desactivadas. Conserva logs en `output/acceptance/` y retira recursos al finalizar; verificar limpieza si hay interrupciones.
No lanzar todas las suites indiscriminadamente ni usar la base operativa si falta una imagen. Leer scripts históricos antes de ejecutarlos.

## Inspección visual
Interfaz: escritorio/móvil, textos largos, vacío/carga/error, filtros, paginación, diálogos y foco según lo cambiado.
PDF: cortes, encabezados repetidos, pie, cifras, varias páginas y ancho térmico.
Excel: tipos, formatos, totales, combinaciones, anchos e impresión.
Declarar controles pendientes y causas; no reutilizar resultados históricos como evidencia actual.
