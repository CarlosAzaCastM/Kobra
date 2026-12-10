import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { WebhookLog } from '../../models/kobra.models';
import { KobraApiService } from '../../services/kobra-api.service';
import { RealtimeService } from '../../services/realtime.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'kbr-bitacora',
  standalone: true,
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './bitacora.component.html',
  styleUrl: './bitacora.component.css',
})
export class BitacoraComponent implements OnInit {
  private readonly api = inject(KobraApiService);
  private readonly realtime = inject(RealtimeService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal<boolean>(true);
  readonly logs = signal<WebhookLog[]>([]);
  readonly selectedLog = signal<WebhookLog | null>(null);

  ngOnInit(): void {
    this.loadLogs();
    this.realtime
      .connectGlobal()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((msg) => {
        if (msg.event === 'pago_conciliado' || msg.event === 'webhook_recibido') {
          this.loadLogs(false);
        }
      });
  }

  loadLogs(showLoader = true): void {
    if (showLoader) this.loading.set(true);
    this.api.getBitacora().subscribe({
      next: (data) => {
        this.logs.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.show('Error al cargar la bitácora', 'danger');
      },
    });
  }

  openDrawer(log: WebhookLog): void {
    this.selectedLog.set(log);
  }

  closeDrawer(): void {
    this.selectedLog.set(null);
  }

  formatJson(obj: unknown): string {
    return JSON.stringify(obj ?? {}, null, 2);
  }

  async copyPayload(log: WebhookLog): Promise<void> {
    const text = this.formatJson(log.payload_json);
    try {
      await navigator.clipboard.writeText(text);
      this.toast.show('Payload copiado', 'info');
    } catch {
      this.toast.show('No se pudo copiar al portapapeles', 'warning');
    }
  }
}
