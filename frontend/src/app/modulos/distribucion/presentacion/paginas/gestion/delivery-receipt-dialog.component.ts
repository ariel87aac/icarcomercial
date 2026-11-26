import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, input, OnDestroy, OnInit, output, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { MessageModule } from 'primeng/message';
import { Subscription } from 'rxjs';
import { RouteDelivery } from '../../../../../compartido/modelos';

@Component({
  selector: 'app-delivery-receipt-dialog',
  standalone: true,
  imports: [ButtonModule, DialogModule, MessageModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p-dialog [visible]="true" (visibleChange)="!$event && closed.emit()" [modal]="true"
      [style]="{width:'min(540px,96vw)'}" header="Entrega confirmada" [draggable]="false">
      <p class="receipt-intro">La entrega quedó registrada. Puede imprimir el comprobante en papel de 80 mm.</p>
      <dl class="receipt-summary">
        <div><dt>Pedido</dt><dd>{{ delivery().order.code }}</dd></div>
        <div><dt>Cliente</dt><dd>{{ delivery().order.customerNameSnapshot || delivery().order.customer.businessName }}</dd></div>
        <div><dt>Resultado</dt><dd>{{ delivery().result?.result === 'ENTREGA_PARCIAL' ? 'Entrega parcial' : 'Entregada' }}</dd></div>
      </dl>
      @if (loading()) {
        <p-message severity="info" text="Preparando comprobante de 80 mm…" />
      } @else if (failed()) {
        <p-message severity="error" text="No se pudo generar el comprobante. La entrega ya está registrada; reintente sin volver a confirmarla." />
      } @else {
        <p class="receipt-help">El botón abre el PDF. Seleccione imprimir y el tamaño de papel de 80 mm.</p>
      }
      <div class="receipt-actions">
        <p-button label="Cerrar" severity="secondary" [text]="true" (onClick)="closed.emit()" />
        @if (failed()) {
          <p-button label="Reintentar comprobante" icon="pi pi-refresh" (onClick)="loadTicket()" />
        } @else {
          <p-button label="Imprimir ticket 80 mm" icon="pi pi-print" [loading]="loading()"
            [disabled]="!ticketUrl()" (onClick)="openTicket()" />
        }
      </div>
    </p-dialog>
  `,
  styles: `
    .receipt-intro,.receipt-help{color:var(--text-muted);font-size:.78rem;line-height:1.5}
    .receipt-summary{display:grid;gap:.7rem;margin:1rem 0;padding:1rem;border:1px solid var(--surface-border);border-radius:.7rem}
    .receipt-summary div{display:grid;grid-template-columns:5rem minmax(0,1fr);gap:.75rem;font-size:.78rem}
    .receipt-summary dt{color:var(--text-muted)}
    .receipt-summary dd{margin:0;color:var(--text);font-weight:700;overflow-wrap:anywhere}
    .receipt-actions{display:flex;justify-content:flex-end;gap:.6rem;flex-wrap:wrap;margin-top:1.2rem}
    @media(max-width:540px){.receipt-actions{flex-direction:column-reverse}:host ::ng-deep .receipt-actions .p-button{width:100%}}
  `,
})
export class DeliveryReceiptDialogComponent implements OnInit, OnDestroy {
  readonly delivery = input.required<RouteDelivery>();
  readonly closed = output<void>();
  protected readonly loading = signal(false);
  protected readonly failed = signal(false);
  protected readonly ticketUrl = signal<string | null>(null);
  private readonly http = inject(HttpClient);
  private request?: Subscription;

  ngOnInit(): void { this.loadTicket(); }

  ngOnDestroy(): void {
    this.request?.unsubscribe();
    const url = this.ticketUrl();
    if (url) setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  protected loadTicket(): void {
    if (this.loading()) return;
    this.loading.set(true);
    this.failed.set(false);
    this.request = this.http.get(`/api/route-deliveries/${this.delivery().id}/ticket-80mm`, {
      responseType: 'blob',
    }).subscribe({
      next: (blob) => {
        this.loading.set(false);
        if (!blob.size) { this.failed.set(true); return; }
        this.ticketUrl.set(URL.createObjectURL(blob));
      },
      error: () => { this.loading.set(false); this.failed.set(true); },
    });
  }

  protected openTicket(): void {
    const url = this.ticketUrl();
    if (!url) return;
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.click();
  }
}
