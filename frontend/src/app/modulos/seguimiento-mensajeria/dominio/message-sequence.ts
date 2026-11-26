import type { NotificationEvent } from '../../../compartido/modelos-base';

export const MESSAGE_SEQUENCE: Array<{ event: NotificationEvent; label: string; hint: string }> = [
  { event: 'PEDIDO_RECIBIDO', label: 'Solicitar confirmación del pedido', hint: 'Al enviar el pedido: incluye productos, total y enlace para que el cliente lo apruebe.' },
  { event: 'PEDIDO_CONFIRMADO', label: 'Pedido confirmado', hint: 'Cuando el cliente o el equipo confirma el pedido.' },
  { event: 'EN_PREPARACION', label: 'En preparación', hint: 'Cuando se está completando la disponibilidad de los productos.' },
  { event: 'DISPONIBLE_PARA_PREPARAR', label: 'Disponible para preparar', hint: 'Cuando todos los productos están disponibles.' },
  { event: 'PREPARADO', label: 'Preparado', hint: 'Al entregar el pedido preparado a Distribución.' },
  { event: 'ASIGNADO', label: 'Asignado a una ruta', hint: 'Al asignar la ruta; el vehículo todavía no ha salido.' },
  { event: 'SALIDA_RUTA', label: 'En reparto / está en camino', hint: 'Al registrar la salida del vehículo.' },
  { event: 'PROXIMA_ENTREGA', label: 'Próxima entrega', hint: 'Aviso opcional según las paradas pendientes y la configuración de estimación.' },
  { event: 'ENTREGADO', label: 'Pedido entregado', hint: 'Al registrar la entrega completa.' },
  { event: 'ENTREGA_PARCIAL', label: 'Entrega parcial', hint: 'Alternativa al paso 9 cuando se entrega solo una parte.' },
  { event: 'ENTREGA_NO_COMPLETADA', label: 'Entrega no completada', hint: 'Alternativa al paso 9 cuando no se pudo entregar.' },
  { event: 'PAGO_RECIBIDO', label: 'Pago recibido', hint: 'Al confirmar el cobro; puede ocurrir antes o después de la entrega.' },
  { event: 'PEDIDO_CANCELADO', label: 'Pedido cancelado', hint: 'Cuando se cancela el pedido, en la etapa que corresponda.' },
  { event: 'CAMBIO_RELEVANTE', label: 'Cambio de programación o recorrido', hint: 'Aviso opcional cuando se reprograma o cambia la secuencia de reparto.' },
];

export function messageOrder(event: NotificationEvent): number {
  const index = MESSAGE_SEQUENCE.findIndex(item => item.event === event);
  return index < 0 ? MESSAGE_SEQUENCE.length : index;
}

export function messageLabel(event: NotificationEvent): string {
  const index = messageOrder(event);
  return index < MESSAGE_SEQUENCE.length
    ? `${index + 1}. ${MESSAGE_SEQUENCE[index].label}` : 'Borrador · sin envío automático';
}
