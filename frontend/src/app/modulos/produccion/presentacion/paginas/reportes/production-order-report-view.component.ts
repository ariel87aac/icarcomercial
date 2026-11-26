import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ProductionOrderReport } from '../../../dominio/modelos-produccion';

@Component({
  selector: 'app-production-order-report-view', standalone: true,
  templateUrl: './production-order-report-view.component.html',
  styleUrl: './production-report.component.css',
  styles: [':host { display: grid; gap: 1rem; min-width: 0; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductionOrderReportViewComponent {
  readonly report = input.required<ProductionOrderReport>();

  protected number(value: string | number): string {
    return new Intl.NumberFormat('es-BO', { maximumFractionDigits: 6 }).format(Number(value));
  }
  protected shortDate(value: string): string { return value.slice(0, 10).split('-').reverse().join('/'); }
  protected dateTime(value: string | null, missing: string): string {
    if (!value) return missing;
    return new Intl.DateTimeFormat('es-BO', { timeZone: 'America/La_Paz', year: 'numeric', month: '2-digit',
      day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(value));
  }
  protected missingStart(stage: string): string {
    return stage === 'PENDIENTE' ? 'Sin iniciar' : stage === 'CANCELADO' ? 'No registrado' : 'Sin registro';
  }
  protected missingEnd(stage: string): string {
    if (stage === 'CANCELADO') return 'No aplica';
    return ['COMPLETADO', 'CERRADO_CON_INCIDENCIA'].includes(stage) ? 'Sin registro' : 'Pendiente';
  }
  protected missingOrderEnd(status: string): string {
    if (status === 'CANCELADA') return 'No aplica (cancelada)';
    return ['CERRADA', 'CERRADA_INCOMPLETA'].includes(status) ? 'Sin registro' : 'Pendiente de cierre';
  }
  protected statusLabel(status: string): string {
    return ({ BORRADOR: 'Borrador', EMITIDA: 'Emitida', EN_PROCESO: 'En proceso', CERRADA: 'Completada',
      CERRADA_INCOMPLETA: 'Completada con faltantes', CANCELADA: 'Cancelada' } as Record<string, string>)[status] ?? status;
  }
  protected stageLabel(stage: string): string {
    return ({ PENDIENTE: 'Pendiente', EN_PROCESO: 'En proceso', PENDIENTE_RECEPCION: 'Pendiente recepción',
      RECIBIDO_PARCIAL: 'Recibido parcial', COMPLETADO: 'Completado',
      CERRADO_CON_INCIDENCIA: 'Completado con incidencia', CANCELADO: 'Cancelado' } as Record<string, string>)[stage] ?? stage;
  }
}
