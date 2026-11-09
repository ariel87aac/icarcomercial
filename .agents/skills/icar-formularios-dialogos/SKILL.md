---
name: icar-formularios-dialogos
description: "Crear o editar formularios y diálogos ICAR manteniendo campos, controles PrimeNG, distribución, validación, mensajes y acciones de guardar o cancelar."
---

# Formularios y diálogos ICAR

Leer `AGENTS.md`. Rutas relativas a la raíz del repositorio.

## Referencias reales
- `frontend/src/app/aplicacion.component.html`: diálogos y campos administrativos.
- `frontend/src/app/aplicacion.component.scss`: `.dialog-form`, `.form-grid`, `.field`, `.field--full`, `.field-error`, `.form-help`, `.dialog-footer`, `.address-form`.
- `frontend/src/styles.scss`: controles de 0.78rem, radio de diálogo 1rem y borde de cabecera.
- `frontend/src/app/aplicacion.02-openCustomer.ts`: apertura, validación y guardado de clientes.
- `frontend/src/app/modulos/productos/presentacion/paginas/administracion/catalog-admin.component.ts`: formularios de catálogo; revisar también plantilla y estilos inline.

## Procedimiento
1. Identificar campos, DTO, permisos y formulario comparable. Conservar el enfoque reactivo o de plantilla existente; no convertirlo incidentalmente.
2. Reutilizar distribución y controles del contexto. La cuadrícula administrativa pasa de dos columnas a una en móvil; domicilio con mapa tiene otra distribución. Verificar CSS: `.field--wide` no significa necesariamente dos columnas.
3. Mantener obligatoriedad, formatos y valores iniciales de alta/edición. Asociar etiquetas con controles y nombres accesibles a iconos.
4. Seguir patrones de validación existentes como `markAllAsTouched()` al enviar datos inválidos. Conservar validación de API y mostrar errores sin perder lo introducido.
5. Gestionar guardado en curso y evitar envíos duplicados. Mantener las acciones existentes de cancelar/cerrar y las confirmaciones pertinentes; no añadir confirmaciones indiscriminadamente.
6. Los importes de pantalla son provisionales: el backend determina valores persistidos y autoriza operaciones. No sustituir permisos de API por ocultar controles.
7. Comprobar alta, edición, errores, éxito, reapertura, foco, teclado y scroll en móvil. Compilar si cambia código; distinguir pruebas ejecutadas de revisiones pendientes.

No asumir que las clases encapsuladas del componente raíz aplican a un componente nuevo.
