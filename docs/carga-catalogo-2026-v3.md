# Carga inicial del catálogo ICAR — lista 2026-3

## Estado y alcance

Fuente: `LISTA DE PRECIOS IMPLEMENTACIÓN 2026-3.xlsx`, actualizada al **01/11/2026**.
El archivo original no se necesita en el servidor. El snapshot versionado es
`backend/assets/catalogos/lista-precios-2026-v3.json`, con SHA-256 del original,
fila y celdas de origen, nombres normalizados y precios antes/después de la conversión.

La migración `ImportProductList2026V31720000061000` crea, en una base sin catálogo:

| Registro | Cantidad |
| --- | ---: |
| Categorías | 3 |
| Líneas | 14 |
| Unidades | 19 |
| Productos | 91 |
| Presentaciones | 129 |
| Precios | 516 |
| Filas pendientes por falta de peso | 0 |
| Filas ocultas excluidas | 3 |

El usuario confirmó **300 g por paquete** para las 11 presentaciones visibles que
solo indicaban piezas. Están incluidas. Las 119 filas visibles originan 129
presentaciones porque cada uno de los diez graneles se divide en dos tamaños.

No crea existencias, movimientos, clientes, usuarios, pedidos, vehículos ni áreas.
Las categorías, líneas y unidades compatibles se reutilizan si ya fueron creadas.
No es necesario dar de alta manualmente esos maestros.

## Organización y reglas confirmadas

- Categorías: PANADERÍA, POLLO y CERDO.
- Líneas: PANES, PASTELERÍA, OTROS, SEGUNDAS, SALCHICHAS, CHORIZOS,
  MORTADELAS, JAMONES, ENROLLADOS, CONGELADOS, CURADOS, GRANELES,
  BARRAS y REMANENTES. Se unifica REMANENTE/REMANENTES.
- Un producto agrupa tamaños compatibles dentro de la misma categoría y línea.
  Se retiran del nombre los tamaños que pertenecen a la presentación. Se conservan
  separados los productos de líneas diferentes y los productos de segunda/remanentes.
- Unidad base de los productos importados: kilogramo. Cada envase fijo tiene una
  unidad específica, factor de conversión y peso acordes con su contenido.
- Distribuidor y Mayorista toman sus columnas. Minorista y Público reciben cada
  uno un registro con el importe de la columna compartida. No se carga la columna
  sin encabezado de la versión anterior, que ya no existe en esta versión.
- Vigencia inicial: **2026-11-01**, tomada de la fecha de actualización de la lista.
  Sin fecha final. La migración conserva esa fecha aunque se ejecute después.
- Graneles: el usuario confirmó tarifa **por kg**. Cada fila se separa en bolsa de
  5 kg y bolsa de 10 kg, con precio de tarifa × 5 y tarifa × 10 respectivamente.
  Ejemplo distribuidor: 26 Bs/kg produce precios de 130 y 260 Bs por bolsa.
  Las cantidades de pedido y stock se registran en bolsas de cada presentación.
- Barras de peso aproximado: el usuario confirmó tarifa **por kg**. Se conserva
  el peso nominal en la descripción, pero la unidad de venta es kg, con factor 1
  y peso 1 por unidad solicitada. Una barra real de 3,8 kg a 27 Bs/kg se pide como
  **3,8 kg** y cuesta **102,60 Bs**. No ingresar “1” para representar una barra.
- Los remanentes se venden por kg. Las barras pequeñas de pasta de hígado de
  100/200 g, que pertenecen a OTROS y tienen peso fijo, conservan precio por envase.
- El stock se lleva por presentación: las bolsas de 5 y 10 kg no comparten ni
  convierten sus existencias automáticamente.
- PANADERIA filas 13–15: se excluyen por estar ocultas y carecer de línea y precio
  base. Los valores calculados de 1,50/3,00 no se importan.

Pesos completados con 300 g por indicación del usuario: PANADERIA 8, 9, 11, 12,
21, 22, 24, 25 y 26; CERDO 8 y 11. El contenido por piezas se conserva en la
descripción de cada presentación. No quedan filas visibles pendientes.

## Protecciones de la carga

- Requiere productos, presentaciones y precios vacíos. Si encuentra datos, falla
  sin reemplazarlos. No borrar datos para eludir esta precondición.
- La ejecución requiere una transacción; bloquea escrituras en las seis tablas
  del catálogo mientras valida e importa. Un error revierte la carga completa.
- Si un maestro con el mismo nombre está inactivo, o una unidad tiene otro factor,
  precisión o abreviatura, se detiene sin modificarlo.
- Comprueba la integridad SHA-256 del snapshot y valida precios, pesos, duplicados
  y conversiones antes de insertar.
- Genera códigos con las secuencias existentes y registra una auditoría de lote
  `IMPORTAR_CATALOGO_2026_V3`, incluidos IDs creados y correspondencia con el Excel.
- TypeORM registra su aplicación en `migraciones`; repetir `migration:run` no
  vuelve a importar. No borrar esa fila para intentar repetir la carga.
- La compilación y el contexto Docker excluyen `*.local.ts`, en particular el
  importador antiguo no versionado. No copiar su JavaScript al servidor.
- `migration:revert` se rechaza deliberadamente: no elimina datos comerciales.
  Corregir mediante una nueva migración o estudiar la restauración del respaldo.

## Ejecución recomendada en producción

Este procedimiento corresponde al despliegue vigente de
`docs/DESPLEGAR_ICAR_AAPANEL.md`, con proyecto Compose `icarcomercial`,
archivo `compose.production.yaml` y directorio `/www/wwwroot/icar-stack`.
Si el servidor usa otra instalación, adaptar las rutas antes de ejecutar.

1. Los archivos de esta carga deben estar guardados en Git y publicados en la rama
   que utiliza el servidor.
   No basta copiar la migración: también necesita el snapshot y su módulo de lectura.
2. Entrar por SSH en el servidor y ejecutar desde el proyecto:

   ```bash
   cd /www/wwwroot/icar-stack
   bash deploy.sh
   ```

   El script actualiza la rama por fast-forward, construye las imágenes, detiene
   la API, crea y comprueba un respaldo en `backups/`, ejecuta las migraciones y
   reinicia backend/frontend. Programa una ventana de mantenimiento.
   Si detecta que `deploy.sh` cambió al actualizar, pide revisarlo y ejecutarlo otra vez.
3. No volver a ejecutar el bootstrap del administrador ni el sembrador de datos demo.
   No hace falta subir el XLSX ni instalar Python o Excel en producción.
4. Confirmar el mensaje final de despliegue y revisar la migración:

   ```bash
   export DEPLOY_SHA="$(git rev-parse HEAD)"
   docker compose -p icarcomercial --env-file .env.docker -f compose.production.yaml \
     --profile tools run --rm migrate node ./node_modules/typeorm/cli.js \
     migration:show -d dist/base-datos/data-source.js
   ```

   Debe aparecer `[X] ImportProductList2026V31720000061000`.
5. Ejecutar la consulta de comprobación, que es solo de lectura:

   ```bash
   docker compose -p icarcomercial --env-file .env.docker -f compose.production.yaml \
     exec -T database sh -c 'exec psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
     < backend/scripts/catalog-import-verification.sql
   ```

   Comparar los conteos importados de la auditoría con esta guía. Los conteos
   generales pueden incluir maestros preexistentes o altas posteriores.
6. Entrar a Productos y revisar las tres categorías, tamaños, unidades y cuatro
   precios. Verificar especialmente las bolsas de 5/10 kg y las barras vendidas por kg.

El comando que ejecuta únicamente las migraciones, si la imagen del commit ya fue
construida, la API está detenida y ya existe un respaldo comprobado, es:

```bash
docker compose -p icarcomercial --env-file .env.docker -f compose.production.yaml \
  --profile tools run --rm migrate
```

Usar el mismo `DEPLOY_SHA` de la imagen construida. Este comando aplica **todas**
las migraciones pendientes; no selecciona solo la carga de catálogo y no hace
respaldo ni reinicia la API. Para el flujo completo, usar `deploy.sh`.

Si falla, revisar el error y el respaldo antes de continuar. El script puede dejar
la API detenida. No usar `down -v`, `TRUNCATE`, borrados de catálogo ni borrar el
historial de migraciones para resolver el fallo. La recuperación integral está
documentada en la sección 11 de `docs/DESPLEGAR_ICAR_AAPANEL.md`.

## Después de cargar

Asignar las categorías a las áreas reales de Producción y configurar sus usuarios.
Completar clientes, zonas/días de reparto, programación de pedidos, vehículos y
conductores según la operación. Registrar el inventario inicial mediante ingresos
reales por presentación. La lista comercial no contiene cantidades de inventario.

## Verificación reproducible

```bash
npm --prefix backend run calidad
npm --prefix backend run test:acceptance:catalog-import
git diff --check
```

El ejecutor de aceptación compila las fuentes actuales y crea contenedores,
red interna y PostgreSQL temporales, sin puertos publicados, con almacenamiento
en memoria. No inicia la API ni mensajería y no lee credenciales de producción.
Comprueba rollback real ante conflicto de unidad, maestros preexistentes,
rechazo de catálogo ocupado, persistencia de importes/pesos/vigencias,
auditoría, repetición de `migration:run` y rechazo de reversión destructiva.
Retira el entorno al terminar y conserva evidencia en `output/acceptance/`.

Estas pruebas no acreditan que la migración se haya ejecutado en el servidor.

Resultados de esta preparación:

- `npm --prefix backend run calidad`: aprobado, compilación y tipos, 226 pruebas
  en 49 archivos y 10 pruebas adicionales de scripts de administrador.
- `npm --prefix backend run test:acceptance:catalog-import`: 10 comprobaciones
  aprobadas en PostgreSQL aislado. Evidencia:
  `output/acceptance/icar-catalog-test-1795694825244-88268/catalog-import.log`.
- La aceptación registró 91 productos, 129 presentaciones y 516 precios,
  con cero pendientes y tres filas excluidas. El entorno temporal fue retirado.
- Reconciliación independiente del snapshot y el XLSX reorganizado contra el
  original: los 516 importes coinciden con las tarifas y conversiones confirmadas.
- Se revisaron visualmente las hojas Catálogo, Precios y Excluidos del XLSX.
- `git diff --check`: sin errores. No se ejecutó despliegue en producción ni
  revisión de la interfaz web, cuya apariencia no cambia.

El Excel reorganizado es un archivo de revisión. La migración lee exclusivamente
el snapshot JSON versionado; editar el Excel de revisión no modifica la carga.
Después de aplicar la migración, cualquier corrección debe hacerse mediante las
funciones de la aplicación o una migración nueva, conservando este snapshot.
