import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { AuthService } from '../../../../../nucleo/autenticacion/auth.service';

type ReceiptReportKind = 'produccion' | 'retornos';

@Component({
  selector: 'app-receipt-reports',
  standalone: true,
  imports: [FormsModule, ButtonModule, InputTextModule],
  templateUrl: './receipt-reports.component.html',
  styleUrl: './receipt-reports.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReceiptReportsComponent {
  protected readonly auth = inject(AuthService);
  private readonly http = inject(HttpClient);
  private readonly messages = inject(MessageService);
  private readonly today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/La_Paz' }).format(new Date());
  protected readonly from = signal(`${this.today.slice(0, 7)}-01`);
  protected readonly to = signal(this.today);
  protected readonly exporting = signal<ReceiptReportKind | null>(null);
  protected readonly validationError = signal('');

  protected export(kind: ReceiptReportKind): void {
    if (this.exporting()) return;
    const from = this.from(), to = this.to();
    if (!from || !to || from > to) {
      this.validationError.set(!from || !to ? 'Seleccione ambas fechas.' : 'La fecha Desde no puede ser posterior a Hasta.');
      return;
    }
    this.validationError.set('');
    this.exporting.set(kind);
    this.http.get(`/api/inventario/recepciones/${kind}/export`, {
      params: new HttpParams().set('from', from).set('to', to), responseType: 'blob',
    }).subscribe({
      next: blob => {
        this.exporting.set(null);
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `icar-${kind === 'produccion' ? 'entregas-produccion' : 'retornos-recorrido'}-${from}-${to}.pdf`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      },
      error: async (error: HttpErrorResponse) => {
        this.exporting.set(null);
        let detail = 'No se pudo generar el reporte. Intenta nuevamente.';
        if (error.error instanceof Blob) {
          try {
            const body = JSON.parse(await error.error.text());
            detail = Array.isArray(body.message) ? body.message.join('. ') : body.message || detail;
          } catch { /* Conservar el mensaje de respaldo para respuestas no JSON. */ }
        }
        this.messages.add({ severity: 'error', summary: 'Reportes de recepciones', detail });
      },
    });
  }
}
