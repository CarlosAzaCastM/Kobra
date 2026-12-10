import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { DashboardSummary, LiveFeedEvent } from '../../models/kobra.models';
import { KobraApiService } from '../../services/kobra-api.service';
import { RealtimeService } from '../../services/realtime.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'kbr-dashboard',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(KobraApiService);
  readonly realtime = inject(RealtimeService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal<boolean>(true);
  readonly summary = signal<DashboardSummary | null>(null);
  readonly feed = signal<LiveFeedEvent[]>([]);

  ngOnInit(): void {
    this.loadInitialData();
    this.subscribeRealtime();
  }

  private loadInitialData(): void {
    this.loading.set(true);
    this.api.getDashboardSummary().subscribe({
      next: (data) => {
        this.summary.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.show('No se pudo cargar el resumen', 'danger', 'Verifica que el backend esté activo.');
      },
    });

    this.api.getDashboardFeed().subscribe({
      next: (events) => this.feed.set(events),
      error: () => {},
    });
  }

  private refreshSummary(): void {
    this.api.getDashboardSummary().subscribe({
      next: (data) => this.summary.set(data),
    });
  }

  private subscribeRealtime(): void {
    this.realtime
      .connectGlobal()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((msg) => {
        if (msg.event === 'pago_conciliado') {
          this.refreshSummary();
          const newEvent: LiveFeedEvent = {
            id: Number(msg['log_id'] ?? Date.now()),
            tipo: String(msg['event_type'] ?? 'codi.qr.payment_received'),
            cliente_nombre: String(msg['cliente_nombre'] ?? 'Cliente'),
            monto: (msg['monto'] as string | number) ?? null,
            folio_rastreo: (msg['folio_rastreo'] as string) ?? null,
            webhook_verificado: true,
            estatus_evento: 'conciliado',
            created_at: String(msg['paid_at'] ?? msg.timestamp ?? new Date().toISOString()),
            isNew: true,
          };
          this.feed.update((items) => [newEvent, ...items.filter((i) => i.id !== newEvent.id)].slice(0, 30));
          this.toast.show(
            `Pago conciliado · ${newEvent.cliente_nombre}`,
            'success',
            `$${Number(newEvent.monto ?? 0).toFixed(2)} MXN acreditado con $0 comisión.`
          );
        } else if (msg.event === 'cliente_actualizado') {
          this.refreshSummary();
        } else if (msg.event === 'webhook_recibido') {
          const isValid = Boolean(msg['firma_valida']);
          const newEvent: LiveFeedEvent = {
            id: Number(msg['log_id'] ?? Date.now()),
            tipo: String(msg['event_type'] ?? 'webhook.received'),
            cliente_nombre: String(msg['cliente_nombre'] ?? 'Solicitud externa'),
            monto: (msg['monto'] as string | number) ?? null,
            folio_rastreo: (msg['folio_rastreo'] as string) ?? null,
            webhook_verificado: isValid,
            estatus_evento: isValid ? 'conciliado' : 'rechazado',
            created_at: String(msg['created_at'] ?? msg.timestamp ?? new Date().toISOString()),
            isNew: true,
          };
          this.feed.update((items) => [newEvent, ...items.filter((i) => i.id !== newEvent.id)].slice(0, 30));
          if (!isValid) {
            this.toast.show(
              'Webhook bloqueado por firma inválida',
              'danger',
              'Registrado en la bitácora de auditoría (HTTP 401).'
            );
          }
        }
      });
  }
}
