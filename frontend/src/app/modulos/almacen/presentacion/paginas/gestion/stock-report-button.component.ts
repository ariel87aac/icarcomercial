import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-stock-report-button',
  standalone: true,
  imports: [ButtonModule],
  template: `
    <p-button label="Reporte PDF" icon="pi pi-file-pdf" [outlined]="true" [loading]="exporting()"
      title="Existencias actuales en carta vertical, con los filtros seleccionados" (onClick)="export()" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StockReportButtonComponent {
  readonly params = input.required<HttpParams>();
  protected readonly exporting = signal(false);
  private readonly http = inject(HttpClient);
  private readonly messages = inject(MessageService);

  protected export(): void {
    if (this.exporting()) return;
    this.exporting.set(true);
    this.http.get('/api/inventario/existencias/export', {
      params: this.params(), responseType: 'blob',
    }).subscribe({
      next: blob => {
        this.exporting.set(false);
        const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/La_Paz' }).format(new Date());
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `icar-existencias-${date}.pdf`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      },
      error: async (error: HttpErrorResponse) => {
        this.exporting.set(false);
        let detail = 'No se pudo generar el reporte. Intenta nuevamente.';
        if (error.error instanceof Blob) {
          try {
            const body = JSON.parse(await error.error.text());
            detail = Array.isArray(body.message) ? body.message.join('. ') : body.message || detail;
          } catch { /* Mantener el mensaje de respaldo si la respuesta no es JSON. */ }
        }
        this.messages.add({ severity: 'error', summary: 'Reporte de existencias', detail });
      },
    });
  }
}
