---
name: icar-arquitectura-modulos
description: "Diseñar o refactorizar funcionalidades ICAR cuando cambien límites entre módulos, capas, dependencias o contratos API. Aplicar a extracciones y organización, conservando el monolito modular."
---

# Arquitectura por módulos ICAR

Leer `AGENTS.md` y el estado final de `docs/arquitectura-organizacion-codigo.md`. Rutas de código relativas a la raíz.

1. Ubicar la funcionalidad, consumidores y pruebas. Determinar si cambia estructura, comportamiento, contrato HTTP o esquema; no ampliar el alcance por aplicar un patrón.
2. Consultar [estructura y contratos](references/arquitectura.md), que describe la organización real y los límites transaccionales.
3. Tomar Producción como referencia de capas independientes y composición externa. Un módulo pequeño no necesita todas las capas ni carpetas vacías.
4. Mantener HTTP en controladores, reglas en dominio, coordinación en aplicación y persistencia/integraciones en infraestructura. Resolver dependencias en la composición.
5. Extraer responsabilidades con contratos explícitos. No ampliar cadenas de herencia numeradas ni crear clases que solo reenvíen llamadas sin aportar un límite útil.
6. Preservar serialización, contratos públicos, permisos, auditoría, bloqueos y efectos externos durante reorganizaciones.
7. Comprobar composición NestJS, tipos, imports y pruebas de reglas/arquitectura pertinentes. Si cambia persistencia o atomicidad, usar aceptación aislada. Actualizar documentación desfasada.

## Adaptación de la propuesta externa
Basada en «Base para una skill de arquitectura y desarrollo de ICAR», de Ariel Álvarez Cáceres, versión 1.0 del 8 de noviembre de 2026. Se adoptan separación gradual y contratos; no rutas hipotéticas ni ejemplos de negocio incompatibles. No depende de un archivo de Downloads.

Conservar el límite vigente de 300 líneas sin comprimir código para cumplirlo. No mover aplicaciones a `apps/`, reemplazar TypeORM ni introducir OpenAPI como efecto secundario. ICAR reserva toda la demanda y permite disponibilidad negativa: no aplicar la regla genérica de rechazar toda reserva superior al stock.
