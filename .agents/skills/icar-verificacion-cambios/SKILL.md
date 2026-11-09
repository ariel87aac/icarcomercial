---
name: icar-verificacion-cambios
description: "Seleccionar y ejecutar verificaciones de cambios ICAR según alcance: compilación, tipos, pruebas de negocio, aceptación aislada y revisión visual. Aplicar al validar implementaciones o refactorizaciones."
---

# Verificar cambios ICAR

Leer `AGENTS.md`. Rutas y comandos desde la raíz. Consultar [comprobaciones por alcance](references/comprobaciones.md).

1. Revisar diff y consumidores. Distinguir documentación, interfaz, lógica, persistencia y generadores compartidos.
2. Seleccionar controles para riesgos reales. Leer scripts actuales antes de ejecutarlos, especialmente aceptación con datos o integraciones.
3. Ejecutar y registrar resultados observables. Ante fallos, comprobar su relación con el cambio; no atribuirlos sin evidencia ni ampliar arbitrariamente la reparación.
4. Para reservas, transacciones o concurrencia, usar bases descartables con el ejecutor aislado. No ejecutar scripts históricos contra una base operativa por sus valores predeterminados.
5. Para apariencia, comparar pantallas/documentos con sus referencias. Compilar o comprobar contenido no sustituye la inspección visual.
6. Revisar `git diff --check` y alcance final. Repetir controles satisfactorios solo cuando haya cambios o incertidumbre concreta.
7. Informar comandos, resultados y limitaciones. No presentar cifras históricas de documentación como resultados actuales.

No añadir pruebas que reflejen únicamente la implementación ni ejecutar toda la aceptación por cambios de texto. Si falta entorno, herramienta o imagen, indicar qué control quedó pendiente.
