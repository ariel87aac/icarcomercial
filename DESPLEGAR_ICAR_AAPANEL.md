# Guía práctica: ICAR en VPS con aaPanel

## 1. Qué se va a instalar

| Elemento | Configuración |
|---|---|
| Sitio público | `https://ventas.icarbolivia.net` |
| Carpeta propuesta | `/www/wwwroot/icar-stack` |
| Proyecto Docker Compose | `icarcomercial` |
| Frontend | `127.0.0.1:8090` → Nginx interno `8080` |
| Backend de diagnóstico | `127.0.0.1:3030` → NestJS `3000` |
| PostgreSQL | Sin puerto publicado; red `data` interna |
| Volumen persistente | `icarcomercial_postgres_data` |

El recorrido público es aaPanel → frontend → `/api/` → backend → PostgreSQL. aaPanel administra HTTPS. Utiliza exclusivamente `compose.production.yaml`; no lo combines con el Compose de desarrollo.

Los comandos siguientes son para el VPS Ubuntu. Los cambios del repositorio deben estar revisados y publicados en la rama aprobada antes de clonar o actualizar. Esta guía usa `main`. No sobrescribas sitios, redes o volúmenes de otros sistemas.

## 2. Revisar el servidor

Usa una cuenta con acceso a Docker y permisos sobre la carpeta de ICAR. El script requiere Git, Docker Compose v2, curl, gzip, ss, awk, sed, grep, df, free y las utilidades habituales de Ubuntu. Exige al menos 2 GiB de memoria disponible y 10 GiB libres antes de construir; son mínimos, no una garantía de capacidad.

```bash
docker compose version
docker compose ls --all
docker ps --format 'table {{.Names}}\t{{.Ports}}'
docker volume ls
free -h
df -h /www/wwwroot
ss -ltnp | grep -E ':(3030|8090)\b' || true
```

En primera instalación, los puertos 3030 y 8090 deben estar libres. Si aparecen ocupados o existe el volumen propuesto, identifica su propietario antes de continuar. No liberes recursos deteniendo aplicaciones ajenas. No abras 3030, 8090 ni 5432 en el firewall.

Comprueba que los registros DNS A y, si existe, AAAA del dominio apunten al VPS correcto.

## 3. Clonar el repositorio

Configura previamente una deploy key SSH de solo lectura para `ariel87aac/icarcomercial`. Si usas un alias SSH para esa clave, adapta el host de la URL. No coloques tokens en la URL.

Comprueba primero que la carpeta no exista:

```bash
test ! -e /www/wwwroot/icar-stack
```

Continúa únicamente si el comando termina correctamente. Si existe, inspecciona su contenido; no clones encima.

```bash
cd /www/wwwroot
git clone --branch main git@github.com:ariel87aac/icarcomercial.git icar-stack
cd /www/wwwroot/icar-stack
git status --short
git branch --show-current
```

## 4. Configurar secretos y URLs

Solo en primera instalación:

```bash
cd /www/wwwroot/icar-stack
umask 077
cp -n .env.docker.example .env.docker
chmod 600 .env.docker
nano .env.docker
```

Completa estos valores:

| Variable | Qué poner |
|---|---|
| `POSTGRES_PASSWORD` | Contraseña aleatoria y única |
| `JWT_SECRET` | Secreto aleatorio; recomendado 64 caracteres hexadecimales, mínimo 32 |
| `CORS_ORIGIN` | `https://ventas.icarbolivia.net` |
| `PUBLIC_APP_URL` | `https://ventas.icarbolivia.net` |
| `NOTIFICATION_WORKER_ENABLED` | `false` durante la puesta en marcha |

Conserva el nombre del proyecto, volumen y puertos de la plantilla. Las URLs se toman de `.env.docker` mediante Compose. Para evitar interpolación accidental de secretos, puedes usar valores aleatorios hexadecimales. No compartas el archivo ni la salida de `compose config` sin `--quiet`.

Mantén `CHANNEL_CREDENTIALS_KEY` estable si la usas para cifrar tokens de canal. No cambies la contraseña PostgreSQL de un volumen existente como si fuera una configuración inicial: cambiar el archivo no cambia la contraseña dentro de la base.

Valida:

```bash
docker compose -p icarcomercial --env-file .env.docker \
  -f compose.production.yaml config --quiet
```

## 5. Desplegar la aplicación

```bash
cd /www/wwwroot/icar-stack
bash deploy.sh
```

El script sigue esta secuencia:

1. Verifica secretos, Git, puertos, volumen y recursos; actualiza la rama actual por fast-forward.
2. Si cambió el propio `deploy.sh`, se detiene y solicita ejecutarlo nuevamente.
3. Construye imágenes etiquetadas con el SHA y levanta PostgreSQL.
4. Espera el estado exacto `healthy` y detiene la API, incluidos sus trabajadores.
5. Genera un respaldo PostgreSQL y valida su índice; registra las imágenes anteriores en un `.meta`.
6. Si la migración histórica de limpieza sigue pendiente, busca filas `[DEMO]` y se detiene si encuentra alguna.
7. Ejecuta el migrador y levanta backend/frontend; comprueba salud y rutas locales.

Habrá una ventana de mantenimiento. Si algo falla después de detener la API, esta puede permanecer detenida: revisa la etapa indicada antes de actuar. No hay restauración automática.

El archivo `.meta` distingue el SHA del checkout anterior de las imágenes realmente asociadas a los contenedores. Para recuperar código, usa las imágenes registradas; un checkout anterior no demuestra qué versión estaba desplegada.

## 6. Crear el primer administrador

Después de un despliegue exitoso, edita temporalmente `.env.docker`:

```dotenv
ADMIN_BOOTSTRAP_CONFIRM=CREATE_ICAR_ADMIN
BOOTSTRAP_ADMIN_USERNAME=administrador
BOOTSTRAP_ADMIN_EMAIL=REEMPLAZAR_CON_CORREO_REAL
BOOTSTRAP_ADMIN_PASSWORD=REEMPLAZAR_CON_CONTRASENA_UNICA
```

La contraseña requiere al menos 14 caracteres y un máximo de 72 bytes UTF-8. Sustituye todos los marcadores antes de ejecutar:

```bash
DEPLOY_SHA="$(git rev-parse HEAD)" docker compose -p icarcomercial \
  --env-file .env.docker -f compose.production.yaml \
  --profile tools run --rm bootstrap-admin
```

Este comando usa la imagen del commit que acabas de desplegar. Rechaza una cuenta administradora existente y registra auditoría. Exige cambiar la contraseña en el primer acceso. Después de éxito, elimina o vacía esas cuatro variables temporales y conserva permisos `600`.

No repitas este paso en actualizaciones ni uses `seed:admin` en producción.

## 7. Configurar el sitio en aaPanel

1. Crea o abre únicamente el sitio `ventas.icarbolivia.net`.
2. Configura el certificado Let's Encrypt del dominio y la redirección HTTP → HTTPS. Conserva las ubicaciones de validación ACME que administra aaPanel.
3. Configura un proxy general hacia `http://127.0.0.1:8090` usando el [fragmento Nginx](deploy/nginx/ventas.icarbolivia.net.conf.example).
4. Si existe `location /`, edítalo; no lo dupliques. No añadas otro proxy `/api/`: lo gestiona el Nginx interno.
5. Conserva las directivas SSL del sitio y valida la configuración:

```bash
/www/server/nginx/sbin/nginx -t
```

Solo si la validación termina correctamente:

```bash
/www/server/nginx/sbin/nginx -s reload
```

Nest confía en dos saltos para la IP del cliente: aaPanel y Nginx del frontend. Esta configuración depende de ese recorrido y de que los puertos internos permanezcan limitados a localhost. Una prueba unitaria de la cadena no sustituye verificar la IP real en el VPS.

## 8. Verificar antes de habilitar usuarios

```bash
docker compose -p icarcomercial --env-file .env.docker \
  -f compose.production.yaml ps
curl -fsS http://127.0.0.1:3030/api/health
curl -fsS http://127.0.0.1:8090/healthz
curl -fsS http://127.0.0.1:8090/api/health
curl -fsS https://ventas.icarbolivia.net/api/health
```

La API debe devolver JSON con `status: ok` y `database: up`; `/healthz` devuelve `ok`. Comprueba en navegador login, cambio de contraseña, cierre de sesión, permisos, módulos principales y enlaces de seguimiento HTTPS.

Mantén mensajería desactivada hasta revisar cola, credenciales y canal. Usa destinatarios propios para pruebas antes de activar el worker.

## 9. Actualizaciones posteriores

Antes de actualizar, avisa de la ventana de mantenimiento. En el VPS:

```bash
cd /www/wwwroot/icar-stack
git status --short
git branch --show-current
```

Continúa solo desde la rama aprobada y sin cambios rastreados pendientes. Si usas `main`:

```bash
cd /www/wwwroot/icar-stack
git pull --ff-only origin main
bash deploy.sh
```

Repite la sección 8. No vuelvas a copiar `.env.docker.example` ni ejecutes el bootstrap. Cada despliegue deja un dump y su `.meta` en `backups/`. Conserva imágenes anteriores hasta cerrar la aceptación; no hagas purgas globales.

## 10. Diagnosticar un fallo

```bash
cd /www/wwwroot/icar-stack
docker compose -p icarcomercial --env-file .env.docker \
  -f compose.production.yaml ps -a
docker compose -p icarcomercial --env-file .env.docker \
  -f compose.production.yaml logs --tail=150 backend frontend database
```

| Situación | Acción |
|---|---|
| Fallo antes de mantenimiento | Corrige la causa; confirma el estado de la versión anterior |
| Fallo de respaldo o bloqueo `[DEMO]`, antes de migrar | Conserva evidencias; si el esquema no cambió, puedes arrancar el contenedor anterior con el comando inferior |
| Fallo durante migración | Mantén la API detenida; inspecciona migraciones y respaldo antes de decidir recuperación |
| API local funciona, dominio devuelve 502 | Revisa destino del proxy aaPanel, DNS y certificado |
| `/api/health` devuelve HTML | Revisa el proxy `/api/` del frontend |

Para arrancar el contenedor existente sin recrearlo, únicamente cuando has confirmado que no se ejecutaron migraciones:

```bash
docker compose -p icarcomercial --env-file .env.docker \
  -f compose.production.yaml start backend
```

## 11. Recuperación de código y datos

### Código compatible con el esquema actual

Consulta las imágenes anteriores en el `.meta` del respaldo. Confirma compatibilidad del esquema y existencia de ambos tags antes de recrear servicios. El ejemplo requiere que backend y frontend anteriores compartan el mismo SHA:

```bash
RECOVERY_SHA=REEMPLAZAR_CON_SHA_ANTERIOR_VERIFICADO
docker image inspect "icarcomercial-backend:$RECOVERY_SHA" >/dev/null
docker image inspect "icarcomercial-frontend:$RECOVERY_SHA" >/dev/null
```

Continúa solo si ambas imágenes existen y has revisado que el Compose actual siga siendo compatible con ellas:

```bash
DEPLOY_SHA="$RECOVERY_SHA" docker compose -p icarcomercial \
  --env-file .env.docker -f compose.production.yaml \
  up -d --no-deps --no-build backend frontend
```

Repite los healthchecks. Si faltan imágenes o sus tags difieren, reconstruye desde el código aprobado o prepara un override explícito; no adivines un SHA.

### Datos

`pg_restore -l` solo valida el índice del dump. No acredita una restauración completa. Antes de restaurar producción, ensaya en una PostgreSQL descartable y aislada con la misma versión mayor, usando `pg_restore --exit-on-error --no-owner --no-acl`; compara migraciones, usuarios y datos de negocio. No dirijas ese ensayo al servicio de producción.

Una restauración real requiere una decisión expresa: respaldar el estado actual, acordar mantenimiento y conciliar operaciones posteriores al dump. No ejecutes `migration:revert`, `down -v`, eliminación de volúmenes ni prune como respuesta automática a un fallo. Copia periódicamente los backups fuera del VPS a almacenamiento protegido y define una retención acorde al uso.

## 12. Evidencias y pendientes

En la preparación inicial se validaron Compose, backend y un arranque Docker descartable con migraciones, bootstrap y salud local. No se ejecutó `deploy.sh` completo en el VPS ni se acreditó restauración integral. La compilación Angular local abortó en esbuild; el build Docker reutilizó una capa de compilación en caché, por lo que no equivale a una recompilación limpia.

Antes de publicar, quedan por comprobar DNS/TLS, sesiones HTTPS, proxy real y restauración completa. El build notificó vulnerabilidades de dependencias, incluida una crítica; su alcance sigue pendiente de identificar y resolver. Estas observaciones no se sustituyen por obtener HTTP 200 en `/api/health`.
