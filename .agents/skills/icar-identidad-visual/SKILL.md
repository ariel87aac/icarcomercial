---
name: icar-identidad-visual
description: "Crear o ajustar pantallas ICAR conservando paleta, tema PrimeNG, tipografía, navegación, tarjetas y adaptación móvil."
---

# Identidad visual ICAR

Leer `AGENTS.md`. Las rutas de código son relativas a la raíz del repositorio; los enlaces de referencias son relativos a esta skill.

1. Identificar la pantalla afectada y una existente comparable. Inspeccionar los estilos globales, locales e inline antes de editar.
2. Consultar [fuentes visuales](references/identidad.md) para localizar tokens y variantes.
3. Reutilizar variables y clases disponibles en el componente. Revisar encapsulación y cascada: una clase del componente raíz no necesariamente es global.
4. Mantener jerarquía, densidad, iconografía PrimeIcons y navegación. Cambiar la paleta o rediseñar únicamente cuando forme parte de la solicitud.
5. Acotar las variantes nuevas a su contexto; no modificar estilos globales para corregir una sola pantalla.
6. Comparar antes/después en escritorio y móvil: contraste, foco, desbordamiento, menú y estados. Compilar si cambia código; informar si no pudo comprobarse la apariencia.

Para tablas y formularios, complementar con las skills respectivas del proyecto. Los colores operativos se reutilizan desde `frontend/src/app/modulos/pedidos/dominio/order-workflow.ts`, no se reemplazan por severidades aproximadas.
