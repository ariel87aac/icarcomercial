import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import { AuthService } from '../../../../../nucleo/autenticacion/auth.service';
import { ChangeRequestPage, ChangeRequestStatus, OrderChangeRequest } from '../../../dominio/change-request';

@Component({
  selector: 'app-change-requests',
  standalone: true,
  imports: [FormsModule, ButtonModule, DialogModule, InputTextModule, PaginatorModule, SelectModule, TableModule, TagModule, TextareaModule],
  templateUrl: './change-requests.component.html',
  styleUrl: './change-requests.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangeRequestsComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  private readonly messages = inject(MessageService);
  protected readonly auth = inject(AuthService);
  protected readonly items = signal<OrderChangeRequest[]>([]);
  protected readonly summary = signal({ total: 0, pending: 0, resolved: 0 });
  protected readonly loading = signal(false);
  protected readonly loadError = signal('');
  protected readonly search = signal('');
  protected readonly status = signal<ChangeRequestStatus | null>('PENDIENTE');
  protected readonly page = signal(1);
  protected readonly limit = signal(25);
  protected readonly total = signal(0);
  protected readonly selected = signal<OrderChangeRequest | null>(null);
  protected readonly detailLoading = signal(false);
  protected readonly detailError = signal('');
  protected readonly saving = signal(false);
  protected readonly drafts = signal<Record<string, string>>({});
  protected readonly response = computed(() => this.drafts()[this.selected()?.id ?? ''] ?? '');
  protected readonly canResolve = computed(() => this.selected()?.status === 'PENDIENTE'
    && this.auth.can('tracking.links.manage') && !this.detailLoading() && !this.detailError() && !this.saving()
    && this.response().trim().length >= 5 && this.response().trim().length <= 1000);
  protected readonly saveError = signal('');
  protected readonly statusOptions = [
    { label: 'Pendientes', value: 'PENDIENTE' }, { label: 'Resueltas', value: 'RESUELTA' },
    { label: 'Todas', value: null },
  ];
  private listVersion = 0;
  private detailVersion = 0;
  private appliedFilters = new HttpParams().set('status', 'PENDIENTE');

  ngOnInit(): void { this.load(); }

  protected filter(): void {
    this.appliedFilters = new HttpParams();
    if (this.status()) this.appliedFilters = this.appliedFilters.set('status', this.status()!);
    if (this.search().trim()) this.appliedFilters = this.appliedFilters.set('search', this.search().trim());
    this.page.set(1);
    this.load();
  }

  protected clear(): void { this.search.set(''); this.status.set('PENDIENTE'); this.filter(); }

  protected changePage(event: PaginatorState): void {
    this.page.set((event.page ?? 0) + 1);
    this.limit.set(event.rows ?? 25);
    this.load();
  }

  protected load(): void {
    const version = ++this.listVersion;
    this.loading.set(true); this.loadError.set('');
    const params = this.appliedFilters.set('page', this.page()).set('limit', this.limit());
    this.http.get<ChangeRequestPage>('/api/order-change-requests/page', { params })
      .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: result => {
          if (version !== this.listVersion) return;
          if (this.page() > result.meta.totalPages) { this.page.set(result.meta.totalPages); this.load(); return; }
          this.items.set(result.data); this.total.set(result.meta.total); this.summary.set(result.summary);
          this.loading.set(false);
        },
        error: () => {
          if (version !== this.listVersion) return;
          this.loading.set(false); this.items.set([]); this.total.set(0);
          this.loadError.set('No se pudieron cargar las solicitudes. Intente actualizar la bandeja.');
        },
      });
  }

  protected open(item: OrderChangeRequest): void {
    this.selected.set(item); this.saveError.set(''); this.refreshDetail(item.id);
  }

  protected refreshDetail(id: string): void {
    const version = ++this.detailVersion;
    this.detailLoading.set(true); this.detailError.set('');
    this.http.get<OrderChangeRequest>(`/api/order-change-requests/${id}`)
      .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: item => {
          if (version !== this.detailVersion || this.selected()?.id !== id) return;
          this.selected.set(item); this.detailLoading.set(false);
        },
        error: error => {
          if (version !== this.detailVersion || this.selected()?.id !== id) return;
          this.detailLoading.set(false); this.detailError.set(this.errorMessage(error, 'No se pudo cargar el detalle.'));
        },
      });
  }

  protected close(): void {
    if (this.saving()) return;
    this.detailVersion++; this.selected.set(null);
  }

  protected setResponse(value: string): void {
    const id = this.selected()?.id;
    if (id) this.drafts.update(drafts => ({ ...drafts, [id]: value }));
    this.saveError.set('');
  }

  protected resolve(): void {
    const item = this.selected();
    if (!item || !this.canResolve()) return;
    this.saving.set(true); this.saveError.set('');
    this.http.post(`/api/order-change-requests/${item.id}/resolve`, { response: this.response().trim() })
      .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: () => {
          this.saving.set(false); this.drafts.update(drafts => { const next = { ...drafts }; delete next[item.id]; return next; });
          this.close(); this.load();
          this.messages.add({ severity: 'success', summary: 'Solicitud resuelta', detail: 'La respuesta quedó registrada y está disponible en el seguimiento del cliente.' });
        },
        error: error => {
          this.saving.set(false); this.saveError.set(this.errorMessage(error, 'No se pudo guardar la respuesta. Su texto se conserva.'));
          if (error.status === 409) { this.refreshDetail(item.id); this.load(); }
        },
      });
  }

  protected date(value: string | null): string {
    return value ? new Intl.DateTimeFormat('es-BO', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value)) : '—';
  }

  private errorMessage(error: HttpErrorResponse, fallback: string): string {
    return typeof error.error?.message === 'string' ? error.error.message : fallback;
  }
}
