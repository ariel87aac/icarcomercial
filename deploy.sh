#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
cd "$ROOT"
PHASE=PRECHECK
TMP_BACKUP=""
COMPOSE=(docker compose --project-name icarcomercial --env-file .env.docker -f compose.production.yaml)

fail() {
  printf 'ERROR [%s]: %s\n' "$PHASE" "$*" >&2
  [[ -z "$TMP_BACKUP" || ! -e "$TMP_BACKUP" ]] || rm -f -- "$TMP_BACKUP"
  exit 1
}
on_error() {
  local code=$?
  [[ -z "$TMP_BACKUP" || ! -e "$TMP_BACKUP" ]] || rm -f -- "$TMP_BACKUP"
  printf 'Despliegue detenido en [%s] (código %s). No se restauró ni eliminó ningún volumen.\n' "$PHASE" "$code" >&2
  exit "$code"
}
trap on_error ERR

for tool in git docker curl gzip ss awk sed grep df free; do command -v "$tool" >/dev/null || fail "Falta la herramienta requerida: $tool"; done
docker compose version >/dev/null 2>&1 || fail 'Se requiere Docker Compose v2.'
[[ -f compose.production.yaml && -f .env.docker ]] || fail 'Falta compose.production.yaml o .env.docker.'
[[ "$(stat -c '%a' .env.docker 2>/dev/null || stat -f '%Lp' .env.docker)" == 600 ]] || fail '.env.docker debe tener permisos 600.'

env_value() { sed -n "s/^$1=//p" .env.docker | tail -n 1 | sed 's/[[:space:]]#.*$//'; }
[[ "$(env_value COMPOSE_PROJECT_NAME)" == icarcomercial ]] || fail 'COMPOSE_PROJECT_NAME debe ser icarcomercial.'
[[ "$(env_value POSTGRES_VOLUME_NAME)" == icarcomercial_postgres_data ]] || fail 'POSTGRES_VOLUME_NAME debe ser icarcomercial_postgres_data.'
for key in POSTGRES_DB POSTGRES_USER POSTGRES_PASSWORD JWT_SECRET; do
  value="$(env_value "$key")"
  [[ -n "$value" && "$value" != *REEMPLAZAR* && "$value" != *CAMBIAR* && "$value" != *GENERAR* ]] || fail "Defina $key en .env.docker."
done
jwt_secret="$(env_value JWT_SECRET)"
[[ ${#jwt_secret} -ge 32 ]] || fail 'JWT_SECRET debe tener al menos 32 caracteres.'
[[ "$(env_value FRONTEND_HOST_PORT)" == 8090 && "$(env_value BACKEND_HOST_PORT)" == 3030 ]] || fail 'Los puertos deben ser FRONTEND_HOST_PORT=8090 y BACKEND_HOST_PORT=3030.'

branch="$(git branch --show-current)"
[[ -n "$branch" && "$branch" != 'HEAD' ]] || fail 'HEAD está separado; seleccione la rama aprobada.'
git diff --quiet && git diff --cached --quiet || fail 'Hay cambios locales rastreados; guárdelos o revíselos antes de actualizar.'
old_sha="$(git rev-parse HEAD)"
previous_images=""
for service in backend frontend; do
  container="$("${COMPOSE[@]}" ps -aq "$service")"
  if [[ -n "$container" ]]; then
    previous_images+="$(docker inspect -f '{{.Name}} image={{.Config.Image}} id={{.Image}}' "$container")"$'\n'
  fi
done
git fetch origin "$branch"
git merge --ff-only "origin/$branch"
new_sha="$(git rev-parse HEAD)"
if ! git diff "$old_sha" "$new_sha" --quiet -- deploy.sh; then
  printf 'El script de despliegue cambió durante la actualización. Revíselo y vuelva a ejecutar bash deploy.sh.\n'
  exit 0
fi
export DEPLOY_SHA="$new_sha"

"${COMPOSE[@]}" config --quiet || fail 'La configuración Compose no es válida.'
docker volume inspect "$(env_value POSTGRES_VOLUME_NAME)" >/dev/null 2>&1 && volume_exists=1 || volume_exists=0
if (( volume_exists )); then
  while read -r container; do
    [[ -z "$container" ]] && continue
    project="$(docker inspect -f '{{ index .Config.Labels "com.docker.compose.project" }}' "$container")"
    service="$(docker inspect -f '{{ index .Config.Labels "com.docker.compose.service" }}' "$container")"
    [[ "$project" == icarcomercial && "$service" == database ]] || fail "El volumen PostgreSQL está asociado a un contenedor ajeno: $container."
  done < <(docker ps -aq --filter "volume=$(env_value POSTGRES_VOLUME_NAME)")
fi

port_is_ours_or_free() {
  local port="$1" service="$2" lines
  lines="$(ss -ltnH "sport = :$port")"
  [[ -z "$lines" ]] && return 0
  local ids
  ids="$(docker ps -q --filter "publish=$port")"
  [[ -n "$ids" ]] || return 1
  local found=false id project name
  while read -r id; do
    project="$(docker inspect -f '{{ index .Config.Labels "com.docker.compose.project" }}' "$id")"
    name="$(docker inspect -f '{{ index .Config.Labels "com.docker.compose.service" }}' "$id")"
    [[ "$project" == icarcomercial && "$name" == "$service" ]] && found=true
  done <<< "$ids"
  $found
}
port_is_ours_or_free 3030 backend || fail 'El puerto 3030 está ocupado por un servicio distinto de icarcomercial/backend.'
port_is_ours_or_free 8090 frontend || fail 'El puerto 8090 está ocupado por un servicio distinto de icarcomercial/frontend.'
available_kb="$(df -Pk . | awk 'NR==2 {print $4}')"
(( available_kb >= 10485760 )) || fail 'Se requieren al menos 10 GiB libres en disco antes de construir.'
mem_kb="$(awk '/MemAvailable:/ {print $2}' /proc/meminfo 2>/dev/null || free -k | awk '/Mem:/ {print $7}')"
(( mem_kb >= 2097152 )) || fail 'Se requieren al menos 2 GiB de memoria disponible.'

PHASE=BUILD
"${COMPOSE[@]}" build database backend frontend
PHASE=DATABASE
"${COMPOSE[@]}" up -d database
wait_healthy() {
  local service="$1" container state
  for attempt in {1..60}; do
    container="$("${COMPOSE[@]}" ps -aq "$service")"
    [[ -n "$container" ]] || fail "No existe el contenedor $service."
    state="$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$container")"
    [[ "$state" == healthy ]] && return 0
    [[ "$state" != exited && "$state" != dead ]] || fail "$service está detenido."
    sleep 3
  done
  fail "$service no alcanzó estado healthy."
}
wait_healthy database

PHASE=MAINTENANCE
"${COMPOSE[@]}" stop backend

PHASE=BACKUP
mkdir -p backups
stamp="$(date -u +%Y%m%d_%H%M%S)"
backup="backups/icar_${stamp}.dump"
TMP_BACKUP="${backup}.tmp.$$"
"${COMPOSE[@]}" exec -T database sh -c 'exec pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc --no-owner --no-acl' > "$TMP_BACKUP"
[[ -s "$TMP_BACKUP" ]] || fail 'El respaldo está vacío.'
"${COMPOSE[@]}" exec -T database pg_restore -l < "$TMP_BACKUP" >/dev/null
mv -- "$TMP_BACKUP" "$backup"
TMP_BACKUP=""
printf '%s\n' "sha_checkout_anterior=$old_sha" "imagenes_anteriores=$previous_images" "sha_nuevo=$new_sha" "respaldo=$backup" "fecha_utc=$(date -u +%FT%TZ)" > "${backup%.dump}.meta"

PHASE=MIGRATION_CHECK
demo_rows="$("${COMPOSE[@]}" exec -T database sh -c 'psql -q -v ON_ERROR_STOP=1 -At -U "$POSTGRES_USER" -d "$POSTGRES_DB"' <<'SQL'
CREATE TEMP TABLE demo_scan(total bigint);
DO $$
DECLARE total bigint := 0; current_count bigint;
BEGIN
  IF to_regclass('migraciones') IS NOT NULL THEN
    EXECUTE 'SELECT count(*) FROM migraciones WHERE name = ''AddUnitKilogramFactorAndCleanDemoData1720000041000''' INTO current_count;
    IF current_count > 0 THEN
      INSERT INTO demo_scan VALUES (0);
      RETURN;
    END IF;
  END IF;
  IF to_regclass('"unidades_medida"') IS NOT NULL THEN
    EXECUTE 'SELECT count(*) FROM unidades_medida WHERE nombre ILIKE ''%[DEMO]%''' INTO current_count;
    total := total + current_count;
  END IF;
  IF to_regclass('"lineas_productivas"') IS NOT NULL THEN
    EXECUTE 'SELECT count(*) FROM lineas_productivas WHERE nombre ILIKE ''%[DEMO]%''' INTO current_count;
    total := total + current_count;
  END IF;
  IF to_regclass('"productos"') IS NOT NULL THEN
    EXECUTE 'SELECT count(*) FROM productos WHERE nombre ILIKE ''%[DEMO]%''' INTO current_count;
    total := total + current_count;
  END IF;
  IF to_regclass('"presentaciones_producto"') IS NOT NULL THEN
    EXECUTE 'SELECT count(*) FROM presentaciones_producto WHERE descripcion ILIKE ''%[DEMO]%''' INTO current_count;
    total := total + current_count;
  END IF;
  IF to_regclass('"pedidos_detalle"') IS NOT NULL THEN
    EXECUTE 'SELECT count(*) FROM pedidos_detalle WHERE producto_descripcion_copia ILIKE ''%[DEMO]%'' OR presentacion_descripcion_copia ILIKE ''%[DEMO]%''' INTO current_count;
    total := total + current_count;
  END IF;
  INSERT INTO demo_scan VALUES (total);
END $$;
SELECT total FROM demo_scan;
SQL
)"
[[ "$demo_rows" =~ ^[0-9]+$ ]] || fail 'No se pudo comprobar si la migración afectaría filas [DEMO].'
if (( demo_rows > 0 )); then
  fail "La migración histórica de limpieza afectaría ${demo_rows} filas [DEMO]. Revise los datos y autorice la estrategia antes de continuar."
fi

PHASE=MIGRATION
"${COMPOSE[@]}" --profile tools run --rm migrate || fail 'La migración falló. La API se mantiene detenida; inspeccione el estado y el respaldo antes de actuar.'

PHASE=APPLICATION
"${COMPOSE[@]}" up -d --no-deps backend frontend
for service in backend frontend; do
  wait_healthy "$service"
done
curl -fsS http://127.0.0.1:3030/api/health | grep -q '"database":"up"' || fail 'La API o su conexión PostgreSQL no está saludable.'
curl -fsS http://127.0.0.1:8090/healthz | grep -qx 'ok' || fail 'Falló el healthcheck del frontend.'
curl -fsS http://127.0.0.1:8090/api/health | grep -q '"database":"up"' || fail 'El proxy /api/ del Nginx interno no responde correctamente.'
printf 'Despliegue completado. SHA=%s Respaldo=%s\n' "$new_sha" "$backup"
printf 'Compruebe el sitio HTTPS después de configurar aaPanel: https://ventas.icarbolivia.net/api/health\n'
