import { IcarReportCellValue } from '../../../compartido/reportes/icar-report.types';

const localDateTime = new Intl.DateTimeFormat('es-BO', {
  timeZone: 'America/La_Paz', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export function isoInstant(value: string | Date | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function productionDateCell(value: string | null, missing: string): IcarReportCellValue {
  if (!value) return { display: missing, excel: missing };
  const parts = Object.fromEntries(localDateTime.formatToParts(new Date(value)).map(part => [part.type, part.value]));
  return {
    display: `${parts.day}/${parts.month}/${parts.year} ${parts.hour}:${parts.minute}`,
    // Excel no conserva zona horaria: guardar la hora civil de Bolivia como fecha ordenable.
    excel: new Date(`${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:00.000Z`),
  };
}

export function missingProductionStart(stage: string): string {
  return stage === 'PENDIENTE' ? 'Sin iniciar' : stage === 'CANCELADO' ? 'No registrado' : 'Sin registro';
}

export function missingProductionEnd(stage: string): string {
  if (stage === 'CANCELADO') return 'No aplica';
  return ['COMPLETADO', 'CERRADO_CON_INCIDENCIA'].includes(stage) ? 'Sin registro' : 'Pendiente';
}

export function missingOrderEnd(status: string): string {
  if (status === 'CANCELADA') return 'No aplica (cancelada)';
  return ['CERRADA', 'CERRADA_INCOMPLETA'].includes(status) ? 'Sin registro' : 'Pendiente de cierre';
}
