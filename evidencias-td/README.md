# Estado vigente tras actualizar despachos

Se aprobaron I4 (47) y flujo unificado (22) en la revisión R2. [Informe actual](INFORME.md) · [Campaña inicial preservada](anteriores/campana-2026-11-22-inicial/INFORME.md). Los apartados siguientes documentan el reconocimiento inicial; la afirmación de código sin cambios corresponde a aquella campaña. La revisión actual cambia dos scripts, con hashes y diff en revisiones/vehicle-dispatch-2026-11-22.

Para regenerar esta actualización se usa `python3 evidencias-td/herramientas/documentar-despachos.py R2`. No se debe ejecutar el generador inicial sobre las revisiones porque no selecciona versiones vigentes.

# Evidencias del Trabajo Dirigido ICAR

## Reconocimiento previo a la ejecución

Se revisó el repositorio en el commit `fbad7a810a238ced4a38badbf2dde9d29edb3213`. El árbol inicial tenía únicamente `evidencias-td/` sin seguimiento. Se preservaron los archivos previos en `anteriores/`; no se consideran resultados de esta campaña.

No existe `package.json` en la raíz. Se usan los manifiestos y locks de `backend/` y `frontend/`, sin instalaciones ni modificaciones. Node local: 26.5.0; npm: 12.0.1. Backend: Vitest y proveedor V8 4.1.11, ambos instalados; 44 archivos `src/**/*.spec.ts`. Las pruebas de recuperación y bootstrap de administrador usan `node:test` y dobles de persistencia. Frontend: Angular; únicamente objetivos build/serve, sin suite de pruebas configurada ni archivos spec.

Docker está disponible. Las imágenes locales son `icar-sistema-comercial-backend:latest` y `icar-sistema-comercial-database:latest`. Se contrastó el manifiesto de dependencias de la imagen backend con el repositorio: coincide. La imagen usa Node 24.20.0. Se registrarán los identificadores de imagen en cada entorno.

El ejecutor `backend/scripts/orders-isolated.acceptance.mjs` admite una suite por base: `admin-recovery`, `orders`, `workflow`, `production`, `production-plant`, `production-scope`, `stock-requests`. Compila fuentes actuales; crea PostgreSQL en tmpfs y una red interna, sin publicar puertos; desactiva el trabajador de notificaciones y retira sus contenedores. No se ejecuta `docker compose exec` contra los servicios operativos.

Las suites `iteration-one.acceptance.mjs`, `iteration-four.acceptance.mjs`, `iteration-five.acceptance.mjs` e `iteration-six.acceptance.mjs` existen pero no están registradas en ese ejecutor. Se preparará un auxiliar equivalente bajo `herramientas/` para ejecutar los archivos originales, con datos sintéticos propios para I5 e I6. I5 requiere un pedido confirmado y PUBLIC_APP_URL=http://localhost:8080. I6 requiere una preparación y un cliente habilitado. Las aserciones no se modificarán.

Los logs anteriores están en `output/acceptance/icar-acceptance-*/`. Las matrices históricas están en `docs/pruebas-aceptacion-*.md`; se usan como referencia, nunca como resultado actual. El detalle del inventario previo queda en `inventario-previo.json`.

## Asignación de módulos propuesta

| Iteración | Módulos reales bajo backend/src/modulos | Observación |
|---|---|---|
| I1 | seguridad, clientes, zonas-reparto | Autenticación, usuarios, roles y auditoría están dentro de seguridad; configuración técnica en nucleo se informa aparte. |
| I2 | productos, pedidos, almacen | Incluye catálogo, precios, inventario y reservas. |
| I3 | produccion | Las solicitudes de stock y recepción cruzan Producción y Almacén. Se evita duplicar cobertura de almacen. |
| I4 | preparacion, distribucion, resumen | Resumen se relaciona con la operación; no tiene suite exclusiva. |
| I5 | seguimiento-mensajeria | Integración simulada; sin envíos reales. |
| I6 | ventas-cobranzas | Ventas, cobros y reportes. |

Esta asignación se somete a revisión del autor, sin condicionar la ejecución técnica. Los módulos compartidos y nucleo se conservan en el reporte global de cobertura.

## Criterios de evidencia

- Cada ejecución registra commit, estado de Git, reloj America/La_Paz, versiones, comando, código de salida y duración. Los cambios sin commit de esta campaña son auxiliares/evidencias, no código de aplicación ni pruebas.
- Se capturan stdout y stderr juntos, conservando el código de salida del proceso (sin ocultarlo con tee). Se reemplazan secretos por `[OCULTO]` antes de guardar y mostrar resultados.
- Las variables de conexiones heredadas se eliminan. Las unitarias reciben una conexión centinela local no operativa; aceptación recibe exclusivamente la base temporal definida por el ejecutor. No se carga el .env operativo.
- Los códigos CP se relacionan por aserciones y comportamiento, no por igualdad numérica. En I5, CP-81 del script comprueba permisos, pero CP-81 de la tesis trata generación de enlaces. Lo mismo sucede con CP-107 de I6. Existen códigos históricos superiores a CP-137.
- Una ejecución fallida conserva los marcadores ya alcanzados; los casos posteriores sin ejecución no se declaran fallidos automáticamente. Cobertura parcial de un caso no equivale a aprobarlo completo.
- No se suman regresión, pruebas enfocadas, preparación de fixtures y aceptación como casos únicos. La cobertura V8 corresponde a unitarias; no incluye tráfico HTTP de aceptación ni pruebas node:test.
- Cobertura: include explícito `src/**/*.ts` y exclusiones predeterminadas de Vitest; reportes json-summary y HTML. Porcentajes por módulo calculados a partir de contadores cubiertos/totales, no promedios simples.
- Pillow no está disponible: se entregan capturas de texto, permitidas por las instrucciones. No se instala software.
- WhatsApp real: no realizado por instrucción expresa. La revisión manual pendiente tendrá rol, datos, acción, expectativa y espacio de resultado; no se presentará compilación como revisión visual.

## Ejecución y lectura

Los auxiliares reproducibles están en `herramientas/`. `INFORME.md` resumirá los resultados y límites. Cada iteración tendrá `casos-5.2.csv`, `tabla-5.4.md`, `evidencias-5.5.md`, `manual-pendiente.md` y su cobertura. El flujo y la regresión se registran una sola vez bajo `transversal/`.
