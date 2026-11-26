import { textoApiMensajes } from '../../textos-api-mensajes';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { AuthService } from '../../../../../nucleo/autenticacion/auth.service';
import { NotificationEvent, NotificationRecord, NotificationStatus, Paginated } from '../../../../../compartido/modelos';
import { MESSAGE_SEQUENCE, messageLabel } from '../../../dominio/message-sequence';

@Component({
  selector: 'app-notification-history',
  standalone: true,
  imports: [FormsModule, ButtonModule, DialogModule, InputTextModule, PaginatorModule, SelectModule, TableModule, TagModule],
  templateUrl: './notification-history.component.html',
  styleUrl: './notification-history.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationHistoryComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly messages = inject(MessageService);
  protected readonly auth = inject(AuthService);
  protected readonly items = signal<NotificationRecord[]>([]);
  protected readonly loading = signal(false);
  protected readonly loadError = signal('');
  protected readonly total = signal(0);
  protected readonly page = signal(1);
  protected readonly limit = signal(25);
  protected readonly event = signal<NotificationEvent | null>(null);
  protected readonly status = signal<NotificationStatus | null>(null);
  protected readonly from = signal('');
  protected readonly to = signal('');
  protected readonly selected = signal<NotificationRecord | null>(null);
  protected readonly dialog = signal(false);
  protected readonly resending = signal<string | null>(null);
  protected readonly eventLabel = messageLabel;
  protected readonly textoApiMensajes = textoApiMensajes;
  protected readonly eventOptions = [
    ...MESSAGE_SEQUENCE.map(item => ({ label: messageLabel(item.event), value: item.event })),
    { label: messageLabel('PEDIDO_BORRADOR'), value: 'PEDIDO_BORRADOR' },
  ];
  protected readonly statusOptions = ['OMITIDO', 'FALLIDO', 'PENDIENTE', 'PROCESANDO', 'REINTENTO', 'ENVIADO', 'ENTREGADO']
    .map(value => ({ label: value, value }));
  private requestVersion = 0;
  private appliedFilters = new HttpParams();

  ngOnInit(): void { this.load(); }

  protected filter(): void {
    if (this.from() && this.to() && this.from() > this.to()) {
      this.messages.add({ severity: 'warn', summary: 'Revise las fechas', detail: 'Desde no puede ser posterior a Hasta.' });
      return;
    }
    let params = new HttpParams();
    if (this.event()) params = params.set('event', this.event()!);
    if (this.status()) params = params.set('status', this.status()!);
    if (this.from()) params = params.set('from', new Date(`${this.from()}T00:00:00`).toISOString());
    if (this.to()) params = params.set('to', new Date(`${this.to()}T23:59:59.999`).toISOString());
    this.appliedFilters = params;
    this.page.set(1);
    this.load();
  }

  protected changePage(event: PaginatorState): void {
    this.page.set((event.page ?? 0) + 1);
    this.limit.set(event.rows ?? 25);
    this.load();
  }

  protected load(): void {
    const version = ++this.requestVersion;
    this.loading.set(true);
    this.loadError.set('');
    const params = this.appliedFilters.set('page', this.page()).set('limit', this.limit());
    this.http.get<Paginated<NotificationRecord>>('/api/notifications', { params }).subscribe({
      next: response => {
        if (version !== this.requestVersion) return;
        this.items.set(response.data); this.total.set(response.meta.total); this.loading.set(false);
      },
      error: error => {
        if (version !== this.requestVersion) return;
        this.items.set([]); this.total.set(0); this.loading.set(false);
        this.loadError.set('No se pudo cargar el historial. Intente actualizarlo.'); this.fail(error);
      },
    });
  }

  protected open(id: string): void {
    this.http.get<NotificationRecord>(`/api/notifications/${id}`).subscribe({
      next: item => { this.selected.set(item); this.dialog.set(true); }, error: error => this.fail(error),
    });
  }

  protected resend(item: NotificationRecord): void {
    if (!item.canResend || this.resending()) return;
    this.resending.set(item.id);
    this.http.post<NotificationRecord>(`/api/notifications/${item.id}/resend`, {}).subscribe({
      next: () => {
        this.resending.set(null); this.load();
        if (this.dialog()) this.open(item.id);
        this.messages.add({ severity: 'success', summary: 'Reenvío solicitado', detail: 'Se creó un nuevo registro en la cola; el original se conserva.' });
      },
      error: error => { this.resending.set(null); this.load(); this.fail(error); },
    });
  }

  protected unsent(item: NotificationRecord): boolean { return item.status === 'OMITIDO' || item.status === 'FALLIDO'; }
  protected severity(status: NotificationStatus): 'success' | 'danger' | 'warn' | 'info' | 'secondary' {
    if (status === 'OMITIDO') return 'secondary';
    if (status === 'FALLIDO') return 'danger';
    if (status === 'ENVIADO' || status === 'ENTREGADO') return 'success';
    return status === 'REINTENTO' ? 'warn' : 'info';
  }
  protected date(value: string): string {
    return new Intl.DateTimeFormat('es-BO', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value));
  }
  private fail(error: HttpErrorResponse): void {
    this.messages.add({ severity: 'error', summary: 'No fue posible completar la operación',
      detail: typeof error.error?.message === 'string' ? textoApiMensajes(error.error.message) : 'Error inesperado' });
  }
}
