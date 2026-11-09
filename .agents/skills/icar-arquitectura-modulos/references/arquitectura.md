# Estructura, contratos y transacciones

Rutas desde la raíz. Manifiestos/locks definen versiones y `docs/arquitectura-organizacion-codigo.md` describe el estado vigente.

| Responsabilidad | Ubicación |
| --- | --- |
| Arranque y composición backend | `backend/src/principal.ts`, `backend/src/aplicacion.module.ts` |
| Configuración técnica | `backend/src/nucleo/configuracion/` |
| Utilidades transversales | `backend/src/compartido/` |
| Dominios backend | `backend/src/modulos/` |
| TypeORM y migraciones | `backend/src/base-datos/` |
| Arranque/configuración frontend | `frontend/src/main.ts`, `frontend/src/app/aplicacion.config.ts` |
| Autenticación frontend | `frontend/src/app/nucleo/autenticacion/` |
| Funcionalidades frontend | `frontend/src/app/modulos/` |
| Despliegue | `compose.yaml`, `database/` y Dockerfiles de aplicaciones |

Conservar nombres como `almacen`, `productos`, `seguimiento-mensajeria` y `ventas-cobranzas`; no trasladar a `apps/`, `features/` o `modules/` por una guía genérica.

## Patrón backend comprobado
`backend/src/modulos/produccion/` contiene `dominio/`, `aplicacion/`, `aplicacion/puertos/`, `aplicacion/modelos/`, `infraestructura/` y `presentacion/`.
- `production-application.providers.ts`: composición NestJS con factories tipadas.
- `production-architecture.spec.ts`: restricciones de imports de capas internas.
- `production-composition.spec.ts`: resolución de proveedores.
- `presentacion/production-error.filter.ts`: traducción de errores a HTTP.
No asumir que todos los módulos ya tienen esta separación. Ubicar puertos según la capa que los necesita; no trasladarlos a dominio por seguir un ejemplo externo.

## Frontend
El shell aún concentra pantallas y usa clases parciales numeradas: contexto existente, no patrón para ampliar. Extraer presentación, acceso a datos y estado solo cuando aporten límites útiles. Conservar estado local cuando no se comparte.
No convertir navegación, formularios ni toda la aplicación como efecto lateral. No importar entidades TypeORM en Angular.

## Contratos API
Tomar `backend/src/modulos/produccion/aplicacion/production-inputs.ts` como referencia de comandos sin decoradores HTTP y `aplicacion/modelos/` como modelos de lectura.
Una asignación estructural TypeScript no elimina campos de entidades en runtime. Comprobar serialización efectiva para preservar contrato y excluir datos internos.
Consultar `backend/src/compartido/dto/pagination-query.dto.ts` y consumidores antes de cambiar paginación. OpenAPI/cliente generado son opciones futuras, no requisitos adoptados.

## Atomicidad y negocio
Consultar `docs/implementacion-flujo-unificado-pedidos.md` y la implementación actual de `workflowTransaction`.
- Confirmar reserva toda la demanda; físico menos reservado puede ser negativo.
- Cobertura asigna existencia física sin duplicar unidades entre pedidos. Reserva, separación en preparación y descuento físico son conceptos distintos.
- Mantener bloqueos, transacciones, auditoría e historial; dos transacciones separadas no garantizan atomicidad conjunta.
- No mantener una transacción abierta mientras se llama al proveedor de mensajería. Conservar cola/outbox y mecanismos de reintento existentes.
- Introducir contratos públicos al extraer dependencias entre módulos sin romper sus transacciones. Evitar nuevas escrituras cruzadas directas a repositorios internos.

## Persistencia y evolución
TypeORM usa `backend/src/base-datos/data-source.ts`, migraciones en `backend/src/base-datos/migraciones/` y sincronización desactivada. Añadir migraciones, no reescribir aplicadas.
Conservar nombres y tipos reales; distinguir importes exactos de representación TypeScript y fechas de calendario de instantes. No rediseñar dinero/estados/identificadores sin una tarea que lo requiera.
Secretos solo en backend; los valores compilados en Angular son públicos. Mantener almacenamiento y healthchecks.
Refactorizar una responsabilidad acotada, localizar consumidores, verificar y documentar; separar cambios funcionales de reorganizaciones cuando facilite su revisión.
