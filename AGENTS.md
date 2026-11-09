# Instrucciones de trabajo — ICAR

## Proyecto y fuentes vigentes
- Monolito modular: `backend/` (NestJS y TypeORM), `frontend/` (Angular y PrimeNG), PostgreSQL en `database/` y despliegue en `compose.yaml`.
- Usar npm y conservar los `package-lock.json` de cada aplicación. Consultar manifiestos y locks para versiones; no actualizarlas como efecto secundario.
- Seguir `docs/arquitectura-organizacion-codigo.md`, considerando su estado final y no pendientes históricos ya resueltos.
- Las rutas de este archivo son relativas a la raíz del repositorio. Las propuestas externas requieren contraste con el código; no justifican mover aplicaciones a `apps/` ni renombrar carpetas.

## Interfaz y continuidad visual
- Preservar la apariencia existente salvo cambio solicitado: colores, tipografía, espaciado, botones, tablas, formularios y navegación.
- Consultar `frontend/src/styles.scss`, `frontend/src/app/aplicacion.config.ts` y los estilos de la pantalla afectada. Reutilizar variables y patrones antes de añadir otros.
- Conservar las variantes de tablas administrativas, producción, kardex y reportes. No uniformarlas incidentalmente.
- Mantener textos visibles en español, estados de carga/vacío/error y comportamiento móvil. Los permisos de interfaz no sustituyen los del backend.
- Los estados del pedido usan `frontend/src/app/modulos/pedidos/dominio/order-workflow.ts`; no inventar etiquetas ni colores equivalentes.

## Arquitectura y negocio
- Organizar por dominios en `modulos/`, con responsabilidades explícitas. En nuevas extracciones, preferir composición y contratos; no ampliar cadenas de herencia numeradas para cumplir tamaño.
- Los archivos activos TS, HTML, CSS y SCSS deben tener como máximo 300 líneas; las migraciones históricas están exentas. Separar por responsabilidad, sin comprimir código para eludir el límite.
- Usar Producción como referencia de capas internas independientes y composición. No asumir que todos los módulos ya están migrados ni refactorizarlos fuera de la tarea.
- Conservar contratos públicos, permisos, auditoría y límites transaccionales durante refactorizaciones.
- Consultar `docs/implementacion-flujo-unificado-pedidos.md` al tocar pedidos, reservas, producción, preparación o reparto. ICAR reserva toda la demanda y permite disponibilidad global negativa; no duplicar cobertura física entre pedidos.
- Mantener TypeORM y `backend/src/base-datos/migraciones/`. Evolucionar el esquema con migraciones nuevas, sin reescribir las aplicadas ni activar sincronización automática.
- Reutilizar los generadores de `backend/src/compartido/reportes/` y las variantes específicas de comprobantes y tickets.

## Skills del proyecto
Aplicar las pertinentes a la tarea; no cargar todas por defecto:
- `.agents/skills/icar-identidad-visual/SKILL.md`: identidad, tema y composición visual.
- `.agents/skills/icar-tablas-listados/SKILL.md`: tablas, filtros y paginación.
- `.agents/skills/icar-formularios-dialogos/SKILL.md`: formularios, validación y modales.
- `.agents/skills/icar-reportes-documentos/SKILL.md`: PDF, Excel, comprobantes y tickets de la aplicación.
- `.agents/skills/icar-arquitectura-modulos/SKILL.md`: límites, contratos y refactorización.
- `.agents/skills/icar-verificacion-cambios/SKILL.md`: seleccionar y ejecutar comprobaciones.

## Comprobaciones y alcance
- Elegir comprobaciones según el cambio. Backend: `npm --prefix backend run calidad`. Frontend: `npm --prefix frontend run calidad`. Tamaño: `node scripts/verificar-tamano-archivos.mjs`.
- Los cambios solo de documentación o skills requieren revisar referencias, coherencia y formato; no requieren compilar las aplicaciones.
- Revisar visualmente las pantallas o documentos afectados cuando cambie su apariencia. Si no se pudo, informarlo; compilar no acredita equivalencia visual.
- Para aceptación con persistencia, usar entornos descartables. Consultar el ejecutor aislado antes de lanzar scripts históricos que puedan usar una base operativa.
- No eliminar datos ni volúmenes para resolver errores de desarrollo. No incorporar secretos en código, documentación o salidas.
- Conservar cambios ajenos, limitar el diff a la tarea y comunicar lo cambiado, las comprobaciones ejecutadas y sus límites reales.
