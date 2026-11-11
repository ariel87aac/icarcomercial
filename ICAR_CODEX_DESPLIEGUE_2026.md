# Guía maestra para Codex — Preparación y despliegue de ICAR Comercial en Ubuntu + aaPanel + Docker

**Proyecto:** Sistema Comercial ICAR — Industrias Cárnicas Arancibia  
**Dominio de producción:** `https://ventas.icarbolivia.net`  
**Repositorio privado:** `https://github.com/ariel87aac/icarcomercial.git`  
**Rama base:** `main`  
**Directorio propuesto en el VPS:** `/www/wwwroot/icar-stack`  
**Proyecto Docker Compose de producción:** `icarcomercial`  
**Puertos del anfitrión verificados libres el 10/11/2026:** `127.0.0.1:3030` (backend), `127.0.0.1:8090` (frontend)  
**Objetivo:** preparar *solo ICAR*, reproducir las garantías operativas del despliegue GPSWEB y dejar un proceso verificable de primera instalación y de actualizaciones, sin afectar los sistemas existentes.

> **Para Codex:** lee este documento como especificación de trabajo y lee también `AGENTS.md` y los archivos reales del repositorio antes de modificarlo. El contenido que sigue distingue hechos verificados, decisiones propuestas y tareas aún por implementar. No asumas que los archivos de producción o los comandos nuevos ya existen. No ejecutes ningún despliegue en el VPS sin autorización explícita; primero crea y prueba los cambios en una rama de trabajo y entrega la revisión.

---

## 1. Objetivo de la tarea encomendada a Codex

Adaptar el repositorio **ICAR Comercial** para un despliegue profesional y seguro sobre un VPS compartido con otros sistemas. El resultado debe incluir una variante de Docker Compose exclusiva para producción, variables de entorno no versionadas, proceso de actualización automatizado, migraciones controladas, copias de seguridad PostgreSQL, referencia de proxy inverso aaPanel, diagnósticos, comprobaciones de funcionamiento y un procedimiento de recuperación.

**No se solicita reescribir la aplicación ni migrar de stack**. Conservar Angular, NestJS, TypeORM, PostgreSQL, las rutas `/api`, los módulos de negocio y la interfaz. Los ajustes de código se limitarán a problemas demostrables que impidan un funcionamiento seguro en producción (p. ej., bootstrap inicial del administrador, confianza en proxies, validación de configuración).

**Orden de ejecución para Codex:**

1. Inspeccionar el repositorio y resumir el estado actual; comparar este documento con el código vigente.
2. Crear una rama de desarrollo específica para despliegue, sin trabajar directamente sobre producción.
3. Implementar archivos y modificaciones limitadas al alcance indicado.
4. Probar compilaciones, checks de calidad, validación de Compose, migraciones y arranque en ambiente descartable.
5. Entregar cambios, instrucciones claras y evidencias. **No hacer `push` a `main`, no crear/reemplazar el sitio aaPanel y no acceder al VPS sin permiso.**
6. Preparar un primer despliegue manual y posteriores actualizaciones mediante una ruta reproducible y segura.

## 2. Fuentes y hechos comprobados

### 2.1 Documentación de GPSWEB facilitada como referencia

Los tres archivos adjuntos son una **referencia de operaciones**, no archivos copiables literalmente al proyecto ICAR:

| Documento de referencia | Enseñanza reutilizable |
|---|---|
| `ACTUALIZAR_GPSWEB_AAPANEL.md` | Flujo Mac → GitHub → VPS; validaciones previas; diagnóstico y actualización; no borrar datos |
| `DEPLOY-DOCKER-AAPANEL.md` | Aislamiento Docker, Git privado con deploy key, Nginx/aaPanel, `.env.docker`, respaldo y healthchecks |
| `deploy.sh` de GPSWEB | Bash estricto (`set -Eeuo pipefail`), comprobaciones de puertos/volumen, `git merge --ff-only`, respaldo previo, migraciones y verificaciones finales |

**No trasladar automáticamente a ICAR** los nombres `gpsweb`, `gpsweb_mysql_data`, `3010`, `8081`, el comando `npm run migrate`, los checks `/health`, `/healthz` con puerto 80 interno, ni los procedimientos específicos de ganado/porcinos. ICAR utiliza **PostgreSQL**, no MySQL, y rutas de salud distintas.

### 2.2 Estado real del repositorio `ariel87aac/icarcomercial` — rama `main`

Se revisaron directamente los archivos del repositorio privado:

| Componente | Estado comprobado |
|---|---|
| `AGENTS.md` | Normas internas obligatorias; mantener arquitectura, estilo, pruebas y límite de 300 líneas para archivos activos TS/HTML/CSS/SCSS |
| `frontend/` | Angular 21 + PrimeNG 21, compilación mediante npm y servicio Nginx sobre **8080 dentro del contenedor** |
| `backend/` | NestJS 12 + TypeORM 0.3 + Node 24, API con prefijo **`/api`**, puerto **3000 dentro del contenedor** |
| `database/` | PostgreSQL 18, `database/Dockerfile` basado en `postgres:18.6-alpine` |
| `compose.yaml` | Compose de desarrollo `name: icar-sistema-comercial`, servicios `database`, `backend`, `frontend`; frontend publica `${APP_PORT:-8080}:8080` **sin limitar a localhost** |
| `frontend/nginx.conf` | Nginx interno escucha en `8080`, atiende Angular y reenvía **`/api/` → `http://backend:3000`** |
| `backend/src/principal.ts` | NestJS aplica `app.setGlobalPrefix('api')`; usa `CORS_ORIGIN` y escucha en `0.0.0.0:3000` |
| `backend/src/nucleo/salud/health.controller.ts` | Ruta **`GET /api/health`**; comprueba `SELECT 1` en PostgreSQL |
| `frontend/nginx.conf` | Ruta de salud **`GET /healthz`** |
| `backend/Dockerfile` | Comando actual: **`npm run migration:run && node dist/principal.js`**; las migraciones se ejecutan automáticamente al iniciar el backend |
| `backend/package.json` | Migración vigente **`npm run migration:run`**, `npm run calidad`, `npm run seed:admin`, scripts de aceptación aislados |
| `backend/src/base-datos/data-source.ts` | Migraciones TypeORM en `backend/src/base-datos/migraciones/`; `synchronize: false`; tabla `migraciones` |
| `database/README.md` | Persistencia PostgreSQL 18 en **`/var/lib/postgresql`**; respaldo con `pg_dump -Fc` |
| `backend/scripts/recover-admin.mjs` | `seed:admin` **rechaza `NODE_ENV=production`**; solo admite `development` o `test` |
| `backend/src/modulos/seguimiento-mensajeria/notification-worker.service.ts` | El trabajador de notificaciones se desactiva con `NOTIFICATION_WORKER_ENABLED=false` |
| `frontend/src/app/nucleo/autenticacion/auth.service.ts` | La interfaz consume rutas relativas (`/api/auth/...`), convenientes para el mismo dominio |
| `.gitignore` | Excluye `.env`, pero **todavía debe excluir explícitamente `.env.docker` y archivos sensibles de producción** |

**Hallazgos críticos:**

1. **No copiar el proxy externo de GPSWEB tal cual.** En ICAR el frontend Nginx ya enruta `/api/`; se recomienda que aaPanel envíe todo `ventas.icarbolivia.net` al frontend local `8090`, y que ese Nginx interno reenvíe `/api/` al backend Docker. Se puede publicar `3030` únicamente en loopback como puerto de diagnóstico, sin usarlo en el proxy de aaPanel.
2. **Separar migraciones y arranque de API.** El `CMD` actual del backend ejecuta migraciones durante el inicio; en producción debe existir una fase específica `migrate` controlada y precedida de respaldo. El servicio `backend` debe arrancar solamente la API, mediante `command` explícito en el Compose de producción o un ajuste igualmente seguro.
3. **Primer administrador de producción: bloqueo real.** El script `seed:admin` no se permite en producción y las migraciones examinadas configuran roles/permisos, no acreditan un usuario administrador listo para iniciar sesión. Codex debe **verificar exhaustivamente si existe otro mecanismo de inicialización** y, si no existe, implementar un bootstrap de producción de uso único, acotado, auditado y probado. No activar `NODE_ENV=development` en un VPS público para eludir el bloqueo ni utilizar la contraseña de ejemplo del README.
4. **El Compose actual no es apto para copiar sin ajustes al VPS compartido.** Publica el frontend en todas las interfaces por defecto. Es necesario un Compose de producción independiente o una estrategia que **reemplace** ese puerto y no lo añada en paralelo.
5. **Una migración histórica manipula datos de demostración.** `1720000041000-add-unit-kilogram-factor-and-clean-demo-data.ts` contiene operaciones `UPDATE` y `DELETE`; revisar el alcance y probar restauración antes de aplicar migraciones a una base operativa. No editar migraciones históricas ya aplicadas.

### 2.3 Auditoría previa del VPS compartido

Servidor observado: Ubuntu 24.04.4 LTS sobre KVM/QEMU, aaPanel, Nginx y Docker. En el inventario del 10/11/2026 hay **4 proyectos Compose y 10 contenedores activos**, con aproximadamente **4,0 GiB de RAM disponible** y **153 GB de espacio libre**. Volver a medir antes de desplegar.

| Proyecto existente — NO MODIFICAR | Componentes | Puertos host ocupados |
|---|---|---|
| `gpsweb` | frontend, backend, MySQL | `127.0.0.1:8081`, `127.0.0.1:3010` |
| `agua-potable-prod` | web, API, MySQL | `127.0.0.1:8088` |
| `limiteapiqr` | frontend, backend, MySQL | `127.0.0.1:8080`, `127.0.0.1:3020` |
| `db-admin` | phpMyAdmin | `127.0.0.1:8082` |

Otras observaciones: Nginx del host usa `80`, `443`, `888`; SSH usa `22`; aaPanel tiene otros sitios; el volumen `weblive2026_postgres_data` y su red pueden contener datos de otro sistema. **No reutilizarlos ni limpiarlos.** Los puertos `3030` y `8090` devolvieron "SIN ESCUCHA TCP DETECTADA" en `ss` el día de la auditoría. **Esta observación no reserva los puertos**; comprobar otra vez.

## 3. Diseño de producción solicitado

```text
Navegador
  https://ventas.icarbolivia.net
              │ HTTPS 443
              ▼
    Nginx del anfitrión / aaPanel
    sitio: ventas.icarbolivia.net
              │ http://127.0.0.1:8090
              ▼
       Contenedor icarcomercial/frontend
       Nginx interno :8080 ───► Angular estático y /healthz
              │ /api/* (prefijo intacto)
              ▼
       Contenedor icarcomercial/backend
       NestJS interno :3000, /api/health
              │ red Docker `data` privada
              ▼
       Contenedor icarcomercial/database
       PostgreSQL 18 :5432, sin puerto host

Ruta opcional SOLO para diagnóstico VPS:
    http://127.0.0.1:3030 → backend:3000
```

**Decisiones firmes:**

- Nombre del proyecto: `icarcomercial`; no heredar `gpsweb` ni los nombres de otros proyectos.
- Ruta física: `/www/wwwroot/icar-stack` (propuesta, confirmar que no existe antes de clonar).
- Frontend: `127.0.0.1:8090:8080`.
- Backend: `127.0.0.1:3030:3000` (solo diagnóstico local).
- PostgreSQL: `expose: 5432` opcional, **sin `ports`**.
- Persistencia PostgreSQL: volumen dedicado de nombre estable `icarcomercial_postgres_data`, montado en `/var/lib/postgresql`.
- Dos redes: `web` para comunicación frontend/backend y `data` con `internal: true` para backend/PostgreSQL/migrador.
- Fase `migrate` efímera; no publica puertos, no queda ejecutándose y usa la **misma imagen compilada** que el backend.
- aaPanel gestiona el dominio y Let's Encrypt. **Nunca sustituir ni duplicar el Nginx global que hoy sirve otros dominios.**
- `NODE_ENV=production`, URLs públicas HTTPS, CORS limitado al dominio y aplicación en UTC (sin cambio colateral de la semántica de fechas del negocio).

## 4. Archivos de entrega que debe preparar Codex

| Archivo | Acción esperada |
|---|---|
| `compose.production.yaml` | **Nuevo**, autónomo, exclusivo del VPS y sin publicación accidental de `8080` |
| `.env.docker.example` | **Nuevo**, solo plantilla sin secretos; puertos, nombre, DB, seguridad, URL, LimiteAPI y trabajador |
| `.gitignore` | Excluir `.env.docker`, `.env.production`, `backups/`, volcados y credenciales privadas sin excluir plantillas |
| `deploy.sh` | **Nuevo** en ICAR, basado en garantías de GPSWEB pero adaptado a PostgreSQL/TypeORM y rutas ICAR |
| `deploy/nginx/ventas.icarbolivia.net.conf.example` | **Nuevo**, ejemplo del bloque *necesario* para aaPanel sin reemplazar el vhost completo ni rutas SSL |
| `DESPLEGAR_ICAR_AAPANEL.md` | **Nuevo**, guía operativa de VPS, primera instalación, actualizaciones, logs y restauración |
| `README.md` | Agregar enlace a la guía de producción; eliminar o advertir el uso inseguro de credenciales iniciales de ejemplo en un servidor público |
| `backend/...` | **Solo si hace falta:** bootstrap seguro de administrador y correcciones demostradas de infraestructura (sin modificar lógica del negocio) |
| `backend/Dockerfile` | Conservar la imagen y Node 24; opcionalmente sustituir `CMD` migrador por solo servidor si se adapta la ejecución también en desarrollo. Alternativa preferida: `command` explícito en Compose de producción |
| `frontend/nginx.conf` | Conservar el proxy `/api/` al backend y el puerto interno `8080`; corregir solo problemas comprobados |
| `AGENTS.md` | No reescribir ni contradecir; cumplir sus límites y pruebas |

**No renombrar** `backend/`, `frontend/`, `database/`, `modulos/` ni alterar los manifiestos sin razón. Conservar `package-lock.json` y las versiones fijadas. No incorporar frameworks adicionales.

## 5. Referencia de `compose.production.yaml` (adaptar y validar)

El siguiente es un **modelo de referencia**, no un archivo ya existente. Codex debe contrastarlo con la versión más reciente del proyecto y validarlo con Docker Compose v2. Es **independiente** de `compose.yaml` de desarrollo: no usar `-f compose.yaml -f compose.production.yaml`, porque la fusión de listas `ports` podría mantener publicado también `8080` en todas las interfaces.

```yaml
name: ${COMPOSE_PROJECT_NAME:-icarcomercial}

x-db-connection: &db-connection
  DATABASE_HOST: database
  DATABASE_PORT: '5432'
  DATABASE_NAME: ${POSTGRES_DB:?Defina POSTGRES_DB}
  DATABASE_USER: ${POSTGRES_USER:?Defina POSTGRES_USER}
  DATABASE_PASSWORD: ${POSTGRES_PASSWORD:?Defina POSTGRES_PASSWORD}
  DATABASE_SSL: 'false'

services:
  database:
    build:
      context: ./database
    image: icarcomercial-postgres:18
    restart: unless-stopped
    environment:
      POSTGRES_DB: ${POSTGRES_DB:?Defina POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER:?Defina POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?Defina POSTGRES_PASSWORD}
      TZ: UTC
      PGTZ: UTC
    volumes:
      - postgres_data:/var/lib/postgresql
    networks: [data]
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U "$${POSTGRES_USER}" -d "$${POSTGRES_DB}"']
      interval: 5s
      timeout: 5s
      retries: 12
      start_period: 15s

  backend:
    build:
      context: ./backend
    image: icarcomercial-backend:local
    # El CMD del Dockerfile actual ejecuta migraciones; aquí se omite adrede.
    command: ['node', 'dist/principal.js']
    restart: unless-stopped
    environment:
      <<: *db-connection
      NODE_ENV: production
      PORT: '3000'
      CORS_ORIGIN: https://ventas.icarbolivia.net
      JWT_SECRET: ${JWT_SECRET:?Defina JWT_SECRET}
      JWT_ACCESS_TTL_SECONDS: ${JWT_ACCESS_TTL_SECONDS:-900}
      REFRESH_TOKEN_TTL_SECONDS: ${REFRESH_TOKEN_TTL_SECONDS:-604800}
      PASSWORD_RESET_TTL_SECONDS: ${PASSWORD_RESET_TTL_SECONDS:-1800}
      # El validador actual lo exige incluso para iniciar API; revisar separación
      # segura del secreto de bootstrap antes de finalizar producción.
      INITIAL_ADMIN_PASSWORD: ${INITIAL_ADMIN_PASSWORD:?Defina INITIAL_ADMIN_PASSWORD}
      INITIAL_ADMIN_USERNAME: ${INITIAL_ADMIN_USERNAME:-admin}
      INITIAL_ADMIN_EMAIL: ${INITIAL_ADMIN_EMAIL:?Defina INITIAL_ADMIN_EMAIL}
      PUBLIC_APP_URL: https://ventas.icarbolivia.net
      LIMITE_API_URL: ${LIMITE_API_URL:-https://apiqr.limiteflix.com/api/v1/messages/send}
      CHANNEL_CREDENTIALS_KEY: ${CHANNEL_CREDENTIALS_KEY:-}
      WHATSAPP_WEBHOOK_TOKEN: ${WHATSAPP_WEBHOOK_TOKEN:-}
      NOTIFICATION_WORKER_ENABLED: ${NOTIFICATION_WORKER_ENABLED:-false}
      NOTIFICATION_WORKER_POLL_MS: ${NOTIFICATION_WORKER_POLL_MS:-5000}
      PUBLIC_TRACKING_RATE_LIMIT: ${PUBLIC_TRACKING_RATE_LIMIT:-30}
      PUBLIC_TRACKING_RATE_WINDOW_MS: ${PUBLIC_TRACKING_RATE_WINDOW_MS:-60000}
    depends_on:
      database:
        condition: service_healthy
    ports:
      - '127.0.0.1:${BACKEND_HOST_PORT:-3030}:3000'
    networks: [web, data]
    healthcheck:
      test: ['CMD', 'node', '-e', "fetch('http://127.0.0.1:3000/api/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 20s

  frontend:
    build:
      context: ./frontend
    image: icarcomercial-frontend:local
    restart: unless-stopped
    depends_on:
      backend:
        condition: service_healthy
    ports:
      - '127.0.0.1:${FRONTEND_HOST_PORT:-8090}:8080'
    networks: [web]
    healthcheck:
      test: ['CMD', 'wget', '--quiet', '--spider', 'http://127.0.0.1:8080/healthz']
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 10s

  migrate:
    image: icarcomercial-backend:local
    profiles: ['tools']
    command: ['npm', 'run', 'migration:run']
    restart: 'no'
    environment:
      <<: *db-connection
      NODE_ENV: production
    depends_on:
      database:
        condition: service_healthy
    networks: [data]

volumes:
  postgres_data:
    name: ${POSTGRES_VOLUME_NAME:-icarcomercial_postgres_data}

networks:
  web:
  data:
    internal: true
```

**Revisiones obligatorias del ejemplo:**

- El montaje en **`/var/lib/postgresql`** es específico del contenedor PostgreSQL 18 utilizado en este repo; no sustituir por `/var/lib/postgresql/data` por costumbre.
- `migrate` debe usar el backend **recién construido**. En la versión de referencia las dos tareas comparten `icarcomercial-backend:local`; no ejecutar un migrador antiguo después de construir otro tag.
- `backend` no debe ejecutar una segunda migración escondida al iniciar. Acreditarlo inspeccionando el `command` final: `docker compose ... config`.
- `.env.docker` define los valores; Compose no debe enviar datos a servidores de otros proyectos.
- Mantener `database` solo en `data`, `frontend` solo en `web`, `backend` en ambas redes.
- `NOTIFICATION_WORKER_ENABLED=false` durante primer despliegue; activarlo únicamente después de verificar configuración real de mensajería, sin enviar pruebas a clientes reales.
- La configuración `INITIAL_ADMIN_PASSWORD` se conserva en el ejemplo **solo porque el validador actual la exige**. Codex debe proponer/mejorar su separación del runtime habitual y aplicar el bootstrap de un solo uso, con pruebas, antes de certificar producción.
- Si Codex implementa etiquetas de imágenes versionadas, actualizar también `deploy.sh`, documentación de logs y rollback de modo consistente; no dejar tags o comandos contradictorios.

## 6. Archivo `.env.docker.example` (solo valores de plantilla)

Nunca escribir contraseñas reales aquí. Crear `.env.docker` **solo en el VPS**, con permisos `600` y propietario del usuario de despliegue. Los valores indicados como `REEMPLAZAR` son obligatorios y el script debe rechazarlos.

```dotenv
# Identidad y puertos del proyecto
COMPOSE_PROJECT_NAME=icarcomercial
FRONTEND_HOST_PORT=8090
BACKEND_HOST_PORT=3030
POSTGRES_VOLUME_NAME=icarcomercial_postgres_data

# Base de datos exclusiva de ICAR
POSTGRES_DB=icar_comercial
POSTGRES_USER=icar_app
POSTGRES_PASSWORD=REEMPLAZAR_CON_SECRETO_UNICO

# Seguridad y autenticación
NODE_ENV=production
JWT_SECRET=REEMPLAZAR_CON_SECRETO_HEX_DE_64_CARACTERES
JWT_ACCESS_TTL_SECONDS=900
REFRESH_TOKEN_TTL_SECONDS=604800
PASSWORD_RESET_TTL_SECONDS=1800
INITIAL_ADMIN_USERNAME=admin
INITIAL_ADMIN_EMAIL=REEMPLAZAR_CON_CORREO_REAL
INITIAL_ADMIN_PASSWORD=REEMPLAZAR_CON_SECRETO_UNICO_DE_BOOTSTRAP

# Dominio y CORS del sistema
CORS_ORIGIN=https://ventas.icarbolivia.net
PUBLIC_APP_URL=https://ventas.icarbolivia.net
DATABASE_SSL=false

# Mensajería existente: no habilitar sin validar credenciales/configuración
LIMITE_API_URL=https://apiqr.limiteflix.com/api/v1/messages/send
CHANNEL_CREDENTIALS_KEY=
WHATSAPP_WEBHOOK_TOKEN=
NOTIFICATION_WORKER_ENABLED=false
NOTIFICATION_WORKER_POLL_MS=5000
PUBLIC_TRACKING_RATE_LIMIT=30
PUBLIC_TRACKING_RATE_WINDOW_MS=60000
```

Generar secretos **en el servidor** sin publicarlos en Git ni en mensajes:

```bash
umask 077
openssl rand -hex 32  # generar por separado JWT_SECRET
openssl rand -hex 32  # generar por separado contraseña de base de datos
openssl rand -hex 32  # generar por separado clave dedicada, si aplica
```

**Nota:** `POSTGRES_PASSWORD` debe ser estable en una base ya inicializada. Modificar la variable en el archivo **no cambia** por sí solo la contraseña del usuario ya creado dentro del volumen. En instalación nueva, no reutilizar contraseñas de GPSWEB, LimiteAPI ni Agua Potable. Evitar símbolos problemáticos sin escapado en archivos `.env` y probar la interpolación de Compose en modo silencioso.

## 7. Contrato de `deploy.sh` para ICAR (a implementar)

Codex debe crear un script seguro, ejecutable con `bash deploy.sh` aunque falte el bit ejecutable, manteniendo `set -Eeuo pipefail`. Nunca copiar el script de GPSWEB sin adaptarlo a PostgreSQL, rutas ICAR y Nginx interno.

### 7.1 Preflight obligatorio

1. Resolver la carpeta real del script y trabajar desde ella.
2. Exigir `git`, `docker`, Docker Compose v2, `curl`, `gzip` o herramientas de respaldo correspondientes, `ss` y utilidades necesarias.
3. Exigir `compose.production.yaml` y `.env.docker`; verificar permisos de secreto y proyecto `icarcomercial`.
4. Comprobar variables obligatorias y rechazar `REEMPLAZAR`, `CAMBIAR`, `GENERAR`, valores vacíos y secretos débiles (`JWT_SECRET` mínimo 32 caracteres).
5. Comprobar que `3030` pertenece al propio `icarcomercial/backend` **o está libre**, y que `8090` pertenece a `icarcomercial/frontend` **o está libre**. Rechazar otros ocupantes, incluidos servicios no Docker.
6. Inspeccionar `icarcomercial_postgres_data`: si existe, verificar qué contenedores lo montan; rechazar montajes ajenos al propio servicio de base de datos. **Nunca crear otro volumen con un nombre parecido para ocultar un error.**
7. Comprobar estado Git limpio para archivos rastreados (no usar `git reset --hard` para “arreglarlo”). Verificar rama seleccionada.
8. `git fetch origin main` y actualización únicamente **fast-forward** cuando corresponda. Detenerse ante divergencias. Si se actualizó el propio `deploy.sh`, hacer primero el `git pull --ff-only` y ejecutar el script nuevo.
9. Ejecutar `docker compose --env-file .env.docker -f compose.production.yaml config --quiet` sin volcar contraseñas; revisar puertos y nombres.
10. Validar recursos de RAM/disco y disponibilidad del volumen antes de construir. No descargar/imprimir archivos `.env` en logs.

**Comando Compose que debe usar la guía y el script** (puede encapsularse en un array Bash):

```bash
docker compose --project-name icarcomercial \
  --env-file .env.docker \
  -f compose.production.yaml ps
```

### 7.2 Secuencia esperada de despliegue

```text
PRECHECK
  ├─ Validar Git, Compose, variables, puertos, volumen y permisos
  ├─ Actualizar código desde la rama aprobada por fast-forward
  └─ Compilar imágenes nuevas de database, backend y frontend
      ↓
BASE DE DATOS
  ├─ Iniciar SOLO database y esperar healthcheck real
  ├─ Crear respaldo lógico PostgreSQL previo a las migraciones
  ├─ Comprobar que el archivo no está vacío y es legible como dump
  └─ Guardar SHA de Git + fecha + nombre del respaldo
      ↓
MIGRACIÓN (fase explícita, sin backend nuevo)
  ├─ Prever mantenimiento si ya hay tráfico real o migración incompatible
  ├─ Ejecutar contenedor temporal migrate con la imagen recién compilada
  ├─ Rechazar código de salida distinto de cero
  └─ Verificar estado/migraciones sin descartar datos
      ↓
APLICACIÓN
  ├─ Iniciar/recrear SOLO backend y frontend del proyecto icarcomercial
  ├─ Esperar healthchecks (no confundir running con healthy)
  ├─ GET 127.0.0.1:3030/api/health (200 y database=up)
  ├─ GET 127.0.0.1:8090/healthz (200)
  ├─ GET 127.0.0.1:8090/api/health (200; prueba Nginx interno)
  ├─ Estado de contenedores y SHA final
  └─ Indicar que el chequeo HTTPS y funcional queda pendiente hasta configurar aaPanel
```

**Precaución sobre migraciones durante actualizaciones:** el esquema puede cambiar mientras la API anterior atiende clientes. Codex debe definir y documentar estrategia de mantenimiento/downtime y verificar compatibilidad; no prometer “cero interrupción”. Si falla una migración, **detener el despliegue antes de actualizar frontend/backend** y explicar el estado parcial de base. No restaurar ni revertir automáticamente.

### 7.3 Backups PostgreSQL

- `mkdir -p backups` dentro del directorio de ICAR; propietario y permisos restringidos (`umask 077`). Excluir `backups/` del repositorio.
- Crear `backups/icar_YYYYMMDD_HHMMSS.dump` usando `pg_dump -Fc` desde el contenedor `icarcomercial/database`.
- Verificar archivo no vacío y leer su tabla de contenido con `pg_restore -l` (en contenedor compatible o host con versión adecuada).
- Capturar errores y limpiar solo el **archivo temporal de backup fallido**, nunca volúmenes.
- Respaldar antes de migrar, incluso en reinstalación de una base ya existente; no asumir que un volumen “nuevo” equivale a base vacía.
- Mantener una copia adicional fuera del VPS, cifrada/protegida. Documentar prueba periódica de restauración en base **descartable y aislada**, nunca sobre producción.

Referencia para un backup manual con entorno y proyecto correctos (validar con Codex antes de llevarlo a automatización):

```bash
cd /www/wwwroot/icar-stack
mkdir -p backups
umask 077
BACKUP="backups/icar_$(date +%Y%m%d_%H%M%S).dump"
docker compose -p icarcomercial --env-file .env.docker -f compose.production.yaml \
  exec -T database sh -c \
  'exec pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc --no-owner --no-acl' > "$BACKUP"
test -s "$BACKUP"
docker compose -p icarcomercial --env-file .env.docker -f compose.production.yaml \
  exec -T database pg_restore -l < "$BACKUP" > /dev/null
printf 'Respaldo verificado: %s\n' "$BACKUP"
```

Si un paso falla, **no continuar hacia la migración**. El ejemplo manual no limpia volcados fallidos: esa protección debe estar implementada en `deploy.sh` con archivo temporal y manejo de errores.

### 7.4 Comandos que debe bloquear o evitar el script

```text
docker compose down -v
docker volume prune
docker system prune --volumes
docker container prune
docker rm -f $(docker ps -aq)
docker system prune -a
git reset --hard
npm run migration:revert  # nunca como rollback automático
git clean -fdx
```

Tampoco detener `nginx`, `docker`, `mysql`, `postgresql` o proyectos Compose **globales**. Una operación con riesgo debe estar acotada a `-p icarcomercial -f compose.production.yaml` y autorizada.

## 8. Primero: resolver el administrador inicial de producción

**Prioridad alta** porque el sistema puede iniciar correctamente sin permitir un primer acceso administrativo.

- Revisar todas las migraciones, `README.md`, autenticación y scripts para detectar si existe usuario inicial seguro; **no asumirlo** a partir del README.
- `backend/scripts/recover-admin.mjs` actualmente rechaza producción por diseño. Conservar esa protección y **no cambiar `NODE_ENV` a `development`** en el VPS para ejecutarlo.
- Si no hay cuenta inicial automática, crear un procedimiento nuevo **`admin:bootstrap:production` de ejecución explícita** (nombre sugerido, no existe todavía). Debe: requerir señal de activación y confirmación; conectarse solo a la DB de ICAR; negarse si ya existe administrador; crear identidad con hash de contraseña fuerte; respetar roles, permisos y auditoría; ser transaccional e idempotente de forma segura; no imprimir secretos; no disparar notificaciones.
- Evaluar separar `INITIAL_ADMIN_PASSWORD` de las variables obligatorias del backend en funcionamiento normal. El validador actual lo exige aunque el `seed:admin` no se use; modificarlo solo junto con pruebas e instrucciones consistentes.
- No usar `admin@icar.local`, `Cambiar123!` ni otra credencial de ejemplo para producción.
- Crear pruebas automatizadas positivas y negativas: primera creación, segunda ejecución rechazada, rol no existente, credenciales inválidas, error de DB, ausencia de efecto secundario.
- Documentar ejecución puntual por contenedor temporal, sin volver a ejecutarlo en cada `deploy.sh`.

**Bloqueo de salida:** si Codex no implementa ni verifica un método seguro para obtener la primera cuenta administradora, el sistema **no debe declararse listo para producción**.

## 9. Integración WhatsApp y seguimiento público

ICAR ya tiene integración de mensajería documentada; el VPS también aloja `limiteapiqr` (host `apiqr.limiteflix.com`, publicado por Nginx). **No crear una segunda instancia de LimiteAPI, no modificar ese stack ni conectarse a su base de datos**.

- Mantener `LIMITE_API_URL=https://apiqr.limiteflix.com/api/v1/messages/send` salvo que la configuración real aprobada requiera otra URL.
- El token/canal se configura mediante las funcionalidades de la aplicación; mantener `CHANNEL_CREDENTIALS_KEY` de manera estable si se cifra un token con ella. Cambiar una clave después de guardar tokens puede impedir descifrarlos.
- Conservar secretos webhook fuera de Git. Comprobar, sin revelar tokens, la ruta real y la política de autenticación antes de configurar webhooks externos.
- Primer encendido: `NOTIFICATION_WORKER_ENABLED=false`. Habilitarlo deliberadamente solo tras revisar cola, plantillas, remitente, credenciales y destinatarios de prueba propios.
- `PUBLIC_APP_URL=https://ventas.icarbolivia.net` para enlaces de seguimiento; probar que los enlaces no apunten a localhost.
- Auditar el `req.ip` usado para límites de seguimiento público detrás de **dos proxies** (aaPanel y Nginx Docker). No confiar ciegamente en encabezados `X-Forwarded-For` provenientes del cliente; configurar `trust proxy` solo para proxies conocidos/permitidos tras una prueba de spoofing.
- Validar flujo de pedidos/producción/seguimiento sin realizar envíos reales a clientes durante pruebas.

## 10. Configuración aaPanel / Nginx del dominio

**DNS previo:** confirmar A (y AAAA si existe) de `ventas.icarbolivia.net` apuntando al VPS correcto; verificar desde fuera. No dar por verificado el DNS por el solo hecho de que el dominio fue proporcionado.

En aaPanel crear el sitio **`ventas.icarbolivia.net`** sin tocar vhosts existentes. Emitir certificado SSL Let's Encrypt y redireccionar HTTP a HTTPS después de comprobar la emisión. Configurar **un solo proxy general**:

```nginx
# Bloque de referencia para integrar en el vhost del sitio de ICAR.
# No pegar como archivo global; aaPanel administra las directivas server/SSL.
# Si aaPanel ya generó un location /, EDITARLO en vez de duplicarlo.

client_max_body_size 4m;

location / {
    proxy_pass http://127.0.0.1:8090;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_connect_timeout 5s;
    proxy_read_timeout 60s;
}
```

**No crear un `location /api/` nuevo en aaPanel como parte del camino recomendado:** `frontend/nginx.conf` de ICAR ya administra `/api/` y conserva el prefijo al usar `proxy_pass http://backend:3000;` sin `/` final. El bloque de ejemplo admite 4 MiB a nivel aaPanel; Nginx interno de ICAR ya limita la API a 3 MiB. Revisar si otros endpoints reales necesitan un límite distinto, sin abrir cargas ilimitadas.

Validar sintaxis sin tocar otros sitios:

```bash
/www/server/nginx/sbin/nginx -t
# Solo si la comprobación fue correcta:
/www/server/nginx/sbin/nginx -s reload
```

**No sobrescribir** `/www/server/panel/vhost/nginx/` en bloque, ni copiar certificados del GPSWEB, ni crear otro Nginx que compita por `80`/`443`. No abrir `3030`, `8090` o `5432` en UFW.

## 11. Procedimiento previsto de primera instalación (después de aprobación)

Las órdenes siguientes son pasos **futuros** que debe documentar Codex. No están ejecutadas ni prueban que el dominio ya esté en línea.

### 11.1 Publicación desde la Mac (rama aprobada)

```bash
# En una copia local con cambios validados
git status
git branch --show-current
git diff --stat
npm --prefix backend run calidad
npm --prefix frontend run calidad
node scripts/verificar-tamano-archivos.mjs

# Publicar en una rama revisable; integrar a main por PR/revisión,
# NO hacer push directo a main desde una ejecución automática de Codex.
```

### 11.2 Clonar repositorio privado en el VPS

Usar una **deploy key SSH de solo lectura** asociada exclusivamente a `ariel87aac/icarcomercial`, o una credencial equivalente de mínimos privilegios. No insertar tokens en URL remota ni en shell history. Si el VPS usa varias deploy keys, configurar un alias de host SSH específico para ICAR.

```bash
# Dentro del VPS, solo después de configurar y validar la deploy key
sudo test ! -e /www/wwwroot/icar-stack
cd /www/wwwroot
git clone git@github.com:ariel87aac/icarcomercial.git icar-stack
cd /www/wwwroot/icar-stack
git remote -v
git status
```

> El ejemplo de clonación asume que `github.com` utiliza la identidad SSH correcta. Con alias de host usar la URL SSH configurada para ese alias. No clonar si la carpeta ya existe; inspeccionar antes.

### 11.3 Preparar entorno sin secretos versionados

```bash
cd /www/wwwroot/icar-stack
umask 077
cp .env.docker.example .env.docker
chmod 600 .env.docker
nano .env.docker  # editar con valores reales, no imprimirlos ni adjuntarlos

# Comprobaciones no destructivas
ss -ltnp | grep -E ':(3030|8090)\b' || true
docker compose ls --all
docker ps --format 'table {{.Names}}\t{{.Ports}}'
docker volume ls

docker compose -p icarcomercial --env-file .env.docker \
  -f compose.production.yaml config --quiet
```

**Advertencia**: `config` sin `--quiet` puede imprimir la interpolación, incluidas contraseñas. No compartir esa salida.

### 11.4 Iniciar, registrar evidencia y configurar dominio

```bash
cd /www/wwwroot/icar-stack
bash deploy.sh

docker compose -p icarcomercial --env-file .env.docker \
  -f compose.production.yaml ps

curl -fsS http://127.0.0.1:3030/api/health
curl -fsS http://127.0.0.1:8090/healthz
curl -fsS http://127.0.0.1:8090/api/health
```

Después de levantar Nginx en aaPanel:

```bash
curl -I https://ventas.icarbolivia.net
curl -fsS https://ventas.icarbolivia.net/api/health
curl -I https://ventas.icarbolivia.net/healthz
```

Comprobar también en navegador: formulario de ingreso, autenticación, roles y permisos, catálogo, clientes, pedidos, inventario, producción, programación y despacho, ventas/cobranzas, seguimiento público y experiencia móvil. En pruebas de mensajería, usar números propios y evitar tráfico a clientes reales.

**Criterio de respuesta:** `GET /api/health` debe devolver JSON de la API (no `index.html`) con `status: ok` y `database: up`. `/healthz` debe devolver `ok`. `GET /api/auth/me` sin sesión puede devolver `401`: esto es normal, no reemplaza una prueba funcional.

## 12. Actualizaciones posteriores (operación normal)

En Mac/Codex, tras probar, integrar a la rama aprobada mediante PR. En VPS, comprobar estado local; si se modificó `deploy.sh`, actualizar primero ese script mediante fast-forward; nunca sobrescribir `.env.docker` con el entorno local.

```bash
cd /www/wwwroot/icar-stack
git status
git branch --show-current
git log -1 --oneline
# Si se publicó una nueva versión de deploy.sh, descargar primero main:
git pull --ff-only origin main
# Ejecutar después el nuevo procedimiento, con respaldo automático:
bash deploy.sh
```

Revisar el estado y logs **solo del proyecto ICAR**:

```bash
cd /www/wwwroot/icar-stack
docker compose -p icarcomercial --env-file .env.docker \
  -f compose.production.yaml ps -a

docker compose -p icarcomercial --env-file .env.docker \
  -f compose.production.yaml logs --tail=150 backend

docker compose -p icarcomercial --env-file .env.docker \
  -f compose.production.yaml logs --tail=150 frontend

docker compose -p icarcomercial --env-file .env.docker \
  -f compose.production.yaml logs --tail=150 database
```

Si la migración falla o hay un 502, no ejecutar `down -v`. Revisar nombre de servicios, salud, conexión a DB, Nginx interno, Nginx aaPanel y URLs HTTPS. Registrar SHA previo, SHA nuevo y nombre del respaldo.

## 13. Recuperación y rollback (requiere decisión humana)

**No implementar un rollback de base de datos automático.** Una migración TypeORM puede haber realizado cambios parciales y `migration:revert` no garantiza restaurar datos originales. Un despliegue fallido no implica que se haya revertido.

1. Identificar el punto de fallo, hora, SHA, contenedores activos y migraciones aplicadas; preservar logs relevantes sin secretos.
2. Si el problema es **solo frontend/backend** y el esquema sigue compatible, volver a imágenes o commit anterior **aprobado**, limitando el procedimiento a ICAR. La implementación debe documentar cómo conserva versiones anteriores para volver a ellas; no asumir que la etiqueta `:local` equivale a un historial recuperable.
3. Si la migración fue destructiva/incompatible, planificar mantenimiento y restaurar un respaldo **validado** en una base separada de ensayo antes de decidir actuar sobre producción. Reconciliar operaciones realizadas después del backup.
4. Para restauración real solicitar autorización expresa, respaldar el estado actual y dejar evidencia. Nunca usar un volumen nuevo vacío para aparentar recuperación.
5. Comprobar que GPSWEB, Agua Potable, LimiteAPI y phpMyAdmin siguen funcionando después del incidente.

**Tarea para Codex:** mejorar la propuesta con retención de imágenes etiquetadas por SHA y documentación de rollback de código, *sin* purgar imágenes globales ni poner en riesgo bases existentes. Esta mejora puede ser una fase separada, pero el procedimiento mínimo debe identificar el SHA previo y advertir explícitamente el límite de recuperación.

## 14. Comprobaciones y pruebas que debe ejecutar Codex

| Prueba | Resultado exigido |
|---|---|
| `npm --prefix backend run calidad` | Pasa o se documenta un fallo preexistente reproducible, no ocultarlo |
| `npm --prefix frontend run calidad` | Compila Angular y verifica límite de tamaño |
| `node scripts/verificar-tamano-archivos.mjs` | Cumple `AGENTS.md` |
| `docker compose -p icarcomercial --env-file .env.docker -f compose.production.yaml config --quiet` | Configuración válida sin imprimir secretos |
| Inspección final de puertos en Compose | Solo `127.0.0.1:3030:3000` y `127.0.0.1:8090:8080`; PostgreSQL sin publicación |
| Inspección de redes | Base en `data` privada, frontend en `web`, backend en ambas |
| Arranque descartable de la nueva variante | Base healthy, migración termina en 0, API healthy, Nginx healthy |
| `curl /api/health` directo y pasando por Nginx interno | JSON de backend y conexión de DB establecida |
| `curl /healthz` | HTTP 200 |
| Migración repetida en entorno de prueba | Sin cambios inesperados ni reinicialización de datos; respetar historia de TypeORM |
| Bootstrap administrador en base descartable | Primer alta controlada y segunda rechazada; no credenciales default |
| Tests de autenticación/cookies en HTTPS | Inicio, cierre de sesión, permisos, CSRF/origen según diseño vigente |
| Seguridad de proxies y seguimiento | `req.ip` y limitación de frecuencia correctos, resistencia a `X-Forwarded-For` falsificado |
| Persistencia | Reiniciar solo ICAR y conservar datos; nunca probar borrando volumen de producción |
| Aislamiento de otros proyectos | No hay puertos, volúmenes, redes ni vhosts modificados fuera de `icarcomercial` |
| Archivo `.env.docker` | Ignorado en Git; sin valores reales en PR, README ni logs |
| Restauración de backup | Prueba aislada con `pg_restore` y validación mínima de datos |

Para pruebas que alteren datos, utilizar exclusivamente una base descartable aislada, idealmente los ejecutores `test:acceptance:isolated` ya existentes. No ejecutar suites de aceptación directamente contra una base real. No confundir compilar con verificar todas las funcionalidades ni declarar tests ejecutados si no se realizaron.

## 15. Matriz de problemas frecuentes

| Síntoma | Posibles causas y acción segura |
|---|---|
| `Port is already allocated: 8090` | Comprobar `ss`, `docker ps` y quién ocupa el puerto; no detener aplicaciones ajenas |
| `Port is already allocated: 3030` | Comprobar propiedad Compose y procesos ajenos |
| `bind: address already in use` en 8080 | Se combinó erróneamente Compose de desarrollo o se mantiene `APP_PORT`; usar **solo** producción |
| `502 Bad Gateway` en dominio | Verificar `curl 127.0.0.1:8090/healthz`, frontend/ backend health y destino aaPanel |
| `/api/health` devuelve HTML Angular | Proxy `/api/` mal encaminado; revisar `frontend/nginx.conf` y que preserve prefijo |
| `/api/health` falla por DB | Verificar `icarcomercial/database`, red privada, contraseña y migraciones |
| Error `relation does not exist` | Migración no aplicada; no reiniciar masivamente; revisar tabla `migraciones` |
| `seed:admin` rechaza producción | Comportamiento intencional actual; completar bootstrap autorizado, no bajar `NODE_ENV` |
| Login funciona pero sesión no persiste | Revisar cookies seguras, dominio, HTTPS, `SameSite`, headers y CORS |
| 413 al subir imagen de producto | Revisar `client_max_body_size` en aaPanel e interno, sin subir límites sin control |
| Seguimiento muestra URL localhost | Ajustar `PUBLIC_APP_URL` a HTTPS público y reconstruir/reiniciar si hace falta |
| Notificaciones inesperadas | Mantener trabajador desactivado y revisar cola, canal y secretos antes de activar |
| Volumen PostgreSQL parece vacío | Verificar `POSTGRES_VOLUME_NAME`; no crear un segundo volumen ni continuar migraciones |
| Git se niega a actualizar por divergencia | Diagnosticar commits locales; no `reset --hard` ni sobreescribir cambios sin examen |
| Falta de RAM durante Angular build | Revisar recursos; compilar secuencialmente o usar CI, sin detener contenedores ajenos |

## 16. Lista final de aceptación y reporte para el usuario

Codex debe entregar un resumen con:

- [ ] Archivos creados/modificados con motivo específico y diff limitado.
- [ ] Confirmación del stack y nombre de cada servicio; ninguna modificación a los otros cuatro proyectos.
- [ ] Puertos `3030` / `8090` en loopback; PostgreSQL únicamente interno.
- [ ] `docker compose config --quiet` válido y diagrama de redes correcto.
- [ ] El frontend mantiene proxy `/api/`; aaPanel apunta a `8090`.
- [ ] Migraciones separadas del proceso API; se genera y valida un `pg_dump` antes de ejecutarlas.
- [ ] Bootstrap administrador de producción seguro o bloqueo explícito documentado si está pendiente.
- [ ] `.env.docker` y backups excluidos de Git; variables de ejemplo completas sin secretos.
- [ ] `deploy.sh` detecta conflictos, errores, estado de salud e informa la etapa en que falla.
- [ ] Pruebas ejecutadas con resultado verdadero; listado de las que requieren VPS/aaPanel.
- [ ] Guía de primera instalación, actualización, logs, HTTPS, backup, restauración y rollback.
- [ ] Validación del acceso público, CORS, cookies, enlaces de seguimiento y mensajería desactivada al inicio.
- [ ] SHA o rama entregada y comandos exactos para el despliegue posterior.

## 17. Instrucción resumida para pegar en el chat de Codex

> Revisa integralmente el repositorio `ariel87aac/icarcomercial`, comenzando por `AGENTS.md`, `compose.yaml`, los Dockerfiles, `frontend/nginx.conf`, `backend/src/principal.ts`, `backend/src/base-datos/`, `backend/scripts/recover-admin.mjs` y el documento `ICAR_CODEX_DESPLIEGUE_2026.md`. Implementa **solo** los ajustes de infraestructura necesarios para operar ICAR en el VPS Ubuntu 24.04 + aaPanel compartido, con dominio `ventas.icarbolivia.net`, frontend `127.0.0.1:8090`, backend `127.0.0.1:3030` y PostgreSQL 18 privado. Conserva el proxy `/api/` del frontend interno; aaPanel debe redirigir al frontend. Crea Compose de producción independiente, `.env.docker.example`, `deploy.sh` seguro, ejemplo Nginx y documentación de instalación/actualización. Separa las migraciones TypeORM del arranque API y realiza backups verificables antes de migrar. Soluciona el primer administrador de producción sin ejecutar `seed:admin` con `NODE_ENV=development`. Aísla datos, redes, contenedores y vhosts de los cuatro proyectos existentes; no borres volúmenes, no instales otra base de datos en el host, no cambies lógica comercial ni diseño. Ejecuta pruebas locales/descartables, documenta las evidencias y deja cualquier despliegue real, merge a `main` o modificación del VPS pendiente de aprobación.

---

## 18. Material de consulta

**Archivos del propio repositorio (GitHub privado, rama `main`):**

- `https://github.com/ariel87aac/icarcomercial/blob/main/AGENTS.md`
- `https://github.com/ariel87aac/icarcomercial/blob/main/compose.yaml`
- `https://github.com/ariel87aac/icarcomercial/blob/main/backend/Dockerfile`
- `https://github.com/ariel87aac/icarcomercial/blob/main/frontend/Dockerfile`
- `https://github.com/ariel87aac/icarcomercial/blob/main/frontend/nginx.conf`
- `https://github.com/ariel87aac/icarcomercial/blob/main/backend/src/base-datos/data-source.ts`
- `https://github.com/ariel87aac/icarcomercial/blob/main/backend/scripts/recover-admin.mjs`
- `https://github.com/ariel87aac/icarcomercial/blob/main/docs/stack-tecnologico.md`

**Archivos proporcionados como plantilla de referencia:** `ACTUALIZAR_GPSWEB_AAPANEL.md`, `DEPLOY-DOCKER-AAPANEL.md`, `deploy.sh` (correspondientes a GPSWEB). **Inventario del VPS:** terminal compartida previamente en la conversación, con los nombres y puertos descritos en la sección 2.3.

**Alcance de verificación de esta guía:** se inspeccionó el repositorio privado y las tres referencias; se utilizaron los resultados de una auditoría ya ejecutada por el usuario. No se ha clonado ni modificado el VPS, no se ha ejecutado Docker Compose para ICAR y no se ha comprobado en vivo el DNS/SSL de `ventas.icarbolivia.net`. Los ejemplos son especificaciones que Codex debe implementar y probar antes de usar en producción.
