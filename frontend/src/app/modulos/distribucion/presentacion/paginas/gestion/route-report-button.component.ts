import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '../../../../../nucleo/autenticacion/auth.service';

@Component({
  selector: 'app-route-report-button',
  standalone: true,
  imports: [ButtonModule],
  template: `
    @if (auth.can('distribution.routes.read') || auth.can('distribution.routes.assigned.read')) {
      <p-button [label]="compact() ? 'PDF reparto' : 'Reporte de reparto'" icon="pi pi-file-pdf" [outlined]="true"
        [size]="compact() ? 'small' : undefined" [loading]="exporting()" [disabled]="disabled()"
        [title]="'Descargar PDF vertical de la ruta ' + routeCode()" (onClick)="export()" />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RouteReportButtonComponent {
  readonly routeId = input.required<string>();
  readonly routeCode = input.required<string>();
  readonly compact = input(false);
  readonly disabled = input(false);
  protected readonly exporting = signal(false);
  protected readonly auth = inject(AuthService);
  private readonly http = inject(HttpClient);
  private readonly messages = inject(MessageService);

  protected export(): void {
    if (this.exporting() || this.disabled()) return;
    const routeId = this.routeId();
    const routeCode = this.routeCode();
    const scope = this.auth.can('distribution.routes.read') ? '' : 'assigned/';
    this.exporting.set(true);
    this.http.get(`/api/distribution-routes/${scope}${routeId}/report`, { responseType: 'blob' }).subscribe({
      next: blob => {
        this.exporting.set(false);
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `icar-reparto-${routeCode.toLowerCase().replace(/[^a-z0-9-]+/g, '-')}.pdf`;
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
          } catch { /* Conservar el mensaje de respaldo. */ }
        }
        this.messages.add({ severity: 'error', summary: 'Reporte de reparto', detail });
      },
    });
  }
}
