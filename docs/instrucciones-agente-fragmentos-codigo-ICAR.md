# Instrucciones para el agente: fragmentos de código del Trabajo Dirigido ICAR (apartados 3.x.4)

## Contexto

Trabajas en el repositorio del sistema comercial de ICAR: backend en NestJS (`backend/src/modulos/`) y frontend en Angular (`frontend/`). El Trabajo Dirigido de Ariel Álvarez Cáceres tiene seis iteraciones, y cada una tiene un apartado **3.x.4 Codificación** con dos subapartados:

- **3.x.4.1 Backend:** dos fragmentos por iteración.
- **3.x.4.2 Frontend:** un fragmento por iteración.

En total son **18 espacios**, identificados de `I1-BE-01` a `I6-FE-01` (tabla del Paso 2). Cada espacio debe mostrar código **real** del repositorio que demuestre lo que la tesis dice que se construyó.

Tu trabajo es **encontrar y copiar** esos fragmentos, con su procedencia exacta. No escribes código nuevo ni modificas el existente.

## Reglas obligatorias

1. **Solo lectura.** No modifiques ningún archivo de `backend/`, `frontend/` ni de configuración. Escribe únicamente dentro de `evidencias-td/fragmentos/`.
2. **Copia literal.** El código va tal como está en el archivo: mismos nombres, misma lógica y misma indentación. No lo reescribas, no lo «limpies», no traduzcas identificadores y no agregues comentarios explicativos dentro del código.
3. **Recortes permitidos, siempre marcados.** Puedes quitar imports, decoradores repetitivos, logs o ramas que no aportan, pero cada corte se marca con una línea `// ...` (o `<!-- ... -->` en HTML). Nunca unas dos partes del archivo como si fueran contiguas sin esa marca.
4. **Tamaño: de 15 a 35 líneas por fragmento.** Si el comportamiento ocupa más, elige el núcleo (la condición, la transacción, la validación) y recorta lo demás con `// ...`.
5. **Oculta secretos:** contraseñas, tokens, claves de API, cadenas de conexión, URLs con credenciales y teléfonos reales. Reemplázalos por `[OCULTO]`. Las credenciales de LimiteFlix API nunca deben aparecer.
6. **No inventes.** Si no encuentras código que haga lo que pide un espacio, escribe «No encontrado» y explica qué buscaste. Si el código hace algo parecido pero distinto de lo que dice la tesis, cópialo igual y describe la diferencia en el informe (Paso 5).
7. **Procedencia obligatoria.** Para cada fragmento registra la ruta, el rango de líneas del archivo original, el commit del archivo (`git log -1 --format=%h -- <archivo>`) y el commit de `HEAD`. Si el archivo tiene cambios sin commit (`git status --porcelain -- <archivo>`), avísalo en el informe: el fragmento debe corresponder a código confirmado.
8. **No hagas commit ni push.**

## Paso 0: reconocimiento

1. Registra en `evidencias-td/fragmentos/README.md` la salida de `git rev-parse --short HEAD`, `git status --porcelain` y la fecha y hora (America/La_Paz).
2. Lista `backend/src/modulos/`. En la campaña de pruebas se usó esta asignación de módulos por iteración:

   | Iteración | Módulos del backend |
   |---|---|
   | I1 | seguridad, clientes, zonas-reparto |
   | I2 | productos, pedidos, almacen |
   | I3 | produccion (con cruces hacia almacen) |
   | I4 | preparacion, distribucion, resumen |
   | I5 | seguimiento-mensajeria |
   | I6 | ventas-cobranzas |

3. Lista la estructura de `frontend/src/app/` (dos o tres niveles) y escribe en el README qué carpeta o componente corresponde a cada iteración. Las rutas del frontend no están confirmadas en este documento: confírmalas tú.

## Paso 1: búsqueda

Para cada espacio de la tabla del Paso 2:

1. Busca con `rg` (o `grep -rn`) usando las palabras clave sugeridas, en inglés y en español. Los nombres reales pueden ser distintos: adapta la búsqueda.
2. Revisa los candidatos y elige **el que muestre mejor el comportamiento descrito**. Prefiere un servicio, caso de uso o guard antes que un controlador que solo delega.
3. Si existe una prueba que ejercita ese código, anótala. Las evidencias de la campaña del 22 de noviembre de 2026 están en `evidencias-td/I*/` (por ejemplo, `I2-E01`, la suite `orders`). Así la tesis puede relacionar el código con su prueba.

## Paso 2: los 18 espacios

| ID | Título en la tesis | Qué debe verse en el fragmento | Dónde buscar | Palabras clave sugeridas |
|---|---|---|---|---|
| I1-BE-01 | Verificación de permisos y alcance del cliente en la API | Lectura del permiso requerido por el endpoint, comparación con los permisos del rol y rechazo; comprobación de que una cuenta de cliente solo accede a sus propios registros | `seguridad` (guards, decoradores) y `clientes` | `CanActivate`, `Reflector`, `permission`, `permiso`, `ForbiddenException`, `customerId` |
| I1-BE-02 | Baja lógica del domicilio y selección del domicilio predeterminado | Cambio de estado sin borrado físico, elección del domicilio sustituto y registro de auditoría | `clientes` (por ejemplo `customer-address.service.ts`) | `isDefault`, `predetermin`, `deactivate`, `inactiv`, `audit` |
| I1-FE-01 | Navegación según permisos en el frontend | Consulta de los permisos del usuario y bloqueo o redirección de la ruta, o la ocultación de opciones del menú | guards, servicio de sesión o menú de Configuraciones | `CanActivateFn`, `canActivate`, `hasPermission`, `permissions`, `router.navigate` |
| I2-BE-01 | Confirmación del pedido: reserva total y cobertura sin duplicar | Inicio de la transacción, control de concurrencia o bloqueo, registro de reservas e historial, y reversión ante error | `pedidos` (por ejemplo `infraestructura/order-transitions.ts` o el caso de uso de confirmación) | `confirm`, `transaction`, `queryRunner`, `lock`, `pessimistic`, `reserv` |
| I2-BE-02 | Devolución y reenvío de una solicitud de abastecimiento | Validación del estado, registro del motivo y nuevo envío | `almacen` o `produccion` (solicitudes de stock) | `replenishment`, `stock-request`, `abastecimiento`, `return`, `resend`, `reason` |
| I2-FE-01 | Carrito que conserva el borrador del pedido | Recuperación del borrador existente en lugar de crear uno nuevo al volver al catálogo | componentes o servicios de pedidos del cliente | `draft`, `borrador`, `cart`, `carrito` |
| I3-BE-01 | Requerimiento neto y emisión de la orden de producción | Cálculo que separa faltante, solicitud para stock y ajuste técnico; emisión que vuelve inmutable la orden | `produccion` (dominio o casos de uso) | `requirement`, `requerimiento`, `shortage`, `faltante`, `issue`, `EMITIDA` |
| I3-BE-02 | Entrega de Producción y aceptación por Almacén | Que la existencia solo aumenta cuando Almacén acepta, no cuando Producción declara la entrega | `produccion` y `almacen` | `deliver`, `accept`, `aceptar`, `receive`, `stock movement`, `movimiento` |
| I3-FE-01 | Seguimiento de órdenes filtrado por área | Filtro por el área asignada al usuario y presentación de lo producido y lo recibido | componente de Producción | `area`, `produced`, `received`, `filter` |
| I4-BE-01 | Bloqueo de una preparación incompleta | Comparación entre cantidad solicitada y preparada, y rechazo de la confirmación o del traspaso | `preparacion` | `incomplete`, `incompleta`, `confirm`, `prepared`, `quantity` |
| I4-BE-02 | Salida de la ruta: descuento de existencia y consumo de reserva | En una misma transacción, el descuento de la existencia física, el consumo de la reserva y el cambio de estado de la ruta | `distribucion` (salida de ruta, despacho de vehículo) | `depart`, `salida`, `dispatch`, `transaction`, `reservation`, `stock` |
| I4-FE-01 | Colas Preparar y Despachar | Las colas y la acción de traspaso, con su condición (preparación completa y verificada) | componentes de preparación o distribución | `queue`, `cola`, `dispatch`, `transfer`, `traspaso` |
| I5-BE-01 | Validación del enlace público de seguimiento | Búsqueda por hash del token, control de vigencia y revocación, y respuesta uniforme ante un enlace inválido | `seguimiento-mensajeria` | `tokenHash`, `sha256`, `expires`, `revoked`, `NotFoundException` |
| I5-BE-02 | Cola de notificaciones: idempotencia y reintentos | Clave de idempotencia por pedido, evento y versión, y regla de reintento de fallos recuperables | `seguimiento-mensajeria` (cola, procesador o adaptador) | `idempotency`, `dedupe`, `retry`, `RETRY`, `attempt`, `503` |
| I5-FE-01 | Página pública de seguimiento | Datos que se muestran (estado, paradas previas, rango de llegada) y ausencia de precios, saldos o datos de otros clientes | componente de la ruta pública | `tracking`, `seguimiento`, `public`, `eta`, `range` |
| I6-BE-01 | Venta automática desde la entrega, en una operación atómica | Emisión de la venta al registrar una entrega completa o parcial, con cantidades entregadas, precios históricos y correlativo, en la misma transacción | `ventas-cobranzas` y el registro de entrega en `distribucion` | `sale`, `venta`, `delivery`, `entrega`, `transaction`, `correlativ` |
| I6-BE-02 | Confirmación del cobro y publicación del evento después del commit | Validación de aplicaciones contra saldos, transacción y publicación de `payment.received` después del commit | `ventas-cobranzas` | `payment.received`, `afterCommit`, `outbox`, `confirm`, `balance`, `saldo` |
| I6-FE-01 | Registro y aplicación de un cobro | Distribución de un pago entre las notas con saldo y validación de que lo aplicado coincide con el importe | componente de Caja o cobros | `payment`, `cobro`, `apply`, `aplicar`, `amount` |

## Paso 3: archivo por fragmento

Para cada ID, crea `evidencias-td/fragmentos/<ID>.md` con esta estructura:

````markdown
# <ID>: <Título en la tesis>

- Archivo: `backend/src/modulos/.../archivo.ts`
- Líneas: 120–152 (del archivo original)
- Commit del archivo: `abc1234`
- Commit de HEAD: `fbad7a8`
- Cambios sin commit en el archivo: no
- Prueba relacionada: I2-E01, comprobación CP-27 (o «ninguna localizada»)
- Motivo de la elección: <una o dos frases: por qué este código y no otro candidato>

```ts
<código copiado literalmente, con // ... en cada recorte>
```

## Descripción para la tesis

<Dos o tres frases en español, en tercera persona impersonal («se valida», «se registra»), que expliquen qué hace el fragmento y qué parte del comportamiento demuestra. Nombra las funciones o clases que aparecen. Sin adjetivos de valoración como «robusto» o «eficiente».>

## Coincidencia con la tesis

<«Coincide» o una descripción breve de la diferencia entre lo que hace el código y lo que dice el título del espacio.>
````

Si no encuentras el código, el archivo debe decir «No encontrado», listar las búsquedas realizadas y los candidatos descartados con su motivo.

## Paso 4: textos listos para pegar

Crea `evidencias-td/fragmentos/fragmentos-3.x.4.md` con los 18 fragmentos en orden (I1-BE-01, I1-BE-02, I1-FE-01, I2-BE-01…), agrupados así:

````markdown
## Iteración 1

### 3.2.4.1 Backend

**Fragmento 3.1. Verificación de permisos y alcance del cliente en la API.**

```ts
<código>
```

*Fuente: backend/src/modulos/seguridad/..., líneas 40–68, commit abc1234.*

<Descripción para la tesis.>
````

- Numera los fragmentos de 3.1 a 3.18 en ese orden.
- Los apartados son 3.2.4 (I1), 3.3.4 (I2), 3.4.4 (I3), 3.5.4 (I4), 3.6.4 (I5) y 3.7.4 (I6).
- Usa el lenguaje correcto en cada bloque (`ts` para TypeScript, `html` para plantillas de Angular).
- Si un fragmento no se encontró, deja su título con la línea «No encontrado: <motivo>», para que el autor decida si borra el espacio.

## Paso 5: informe (`evidencias-td/fragmentos/INFORME.md`)

1. Una tabla con los 18 IDs: archivo, líneas, commit, prueba relacionada y estado (Encontrado, Encontrado con diferencias o No encontrado).
2. Las diferencias entre el código y lo que describe la tesis. Por ejemplo, en la cuarta iteración el contrato de despacho de vehículos ya no permite sustituir el vehículo de una ruta en custodia. Si el código de algún espacio refleja ese cambio, indícalo.
3. Los archivos con cambios sin commit que hayas tenido que usar.
4. Las preguntas para el autor.

## Verificación antes de terminar

- [ ] Cada fragmento coincide carácter por carácter con el archivo original en las líneas indicadas, salvo los recortes marcados y los secretos ocultos.
- [ ] Ningún fragmento pasa de 35 líneas.
- [ ] Ningún fragmento contiene secretos.
- [ ] No se modificó ningún archivo fuera de `evidencias-td/fragmentos/` (`git status --porcelain` debe mostrar solo esa carpeta como nueva).
- [ ] Las descripciones nombran funciones o clases que realmente aparecen en el fragmento.
