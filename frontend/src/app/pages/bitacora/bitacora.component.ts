import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { WebhookLog } from '../../models/kobra.models';
import { KobraApiService } from '../../services/kobra-api.service';
import { RealtimeService } from '../../services/realtime.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'kbr-bitacora',
  standalone: true,
  imports: [CurrencyPipe, DatePipe],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <header class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-white">Bitácora de pagos y auditoría</h1>
          <p class="mt-1 text-sm text-zinc-400">
            Registro completo de notificaciones bancarias recibidas, folios de rastreo y verificación criptográfica.
          </p>
        </div>

        <button
          type="button"
          (click)="loadLogs()"
          class="self-start sm:self-auto inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors"
        >
          Actualizar registros
        </button>
      </header>

      <!-- Audit Summary Strip -->
      <section class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div class="kobra-card rounded-xl p-4 flex items-center justify-between">
          <div>
            <span class="block text-xs text-zinc-400">Firmas válidas (HTTP 200)</span>
            <span class="mt-1 block font-mono text-2xl font-semibold text-emerald-400 tabular-nums">
              {{ verifiedCount() }}
            </span>
          </div>
          <span class="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
            Verificado
          </span>
        </div>

        <div class="kobra-card rounded-xl p-4 flex items-center justify-between">
          <div>
            <span class="block text-xs text-zinc-400">Intentos rechazados (HTTP 401)</span>
            <span class="mt-1 block font-mono text-2xl font-semibold text-zinc-200 tabular-nums">
              {{ rejectedCount() }}
            </span>
          </div>
          <span class="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-400">
            Protección activa
          </span>
        </div>

        <div class="kobra-card rounded-xl p-4 flex items-center justify-between">
          <div class="min-w-0">
            <span class="block text-xs text-zinc-400">Último folio Banxico</span>
            <span class="mt-1 block font-mono text-sm font-semibold text-white truncate tabular-nums">
              {{ latestFolio() || 'En espera' }}
            </span>
          </div>
          <span class="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-400 shrink-0">
            CoDi®
          </span>
        </div>
      </section>

      <!-- Responsive Audit Table / Mobile Cards -->
      <section class="kobra-card rounded-xl overflow-hidden">
        @if (loading()) {
          <div class="p-5 space-y-3">
            @for (row of [1, 2, 3, 4]; track row) {
              <div class="flex items-center justify-between py-2 animate-pulse">
                <div class="h-4 w-56 rounded bg-white/10"></div>
                <div class="h-6 w-28 rounded bg-white/10"></div>
              </div>
            }
          </div>
        } @else if (logs().length === 0) {
          <div class="px-6 py-14 text-center">
            <p class="text-sm font-medium text-zinc-200">Sin eventos registrados todavía</p>
            <p class="mt-1 text-xs text-zinc-500 max-w-md mx-auto">
              Cada notificación entrante —tanto pagos válidos con firma Standard Webhooks como intentos rechazados (HTTP 401)— queda auditada aquí automáticamente.
            </p>
          </div>
        } @else {
          <!-- Mobile & Tablet Cards (< 1024px) -->
          <div class="lg:hidden divide-y divide-white/[0.08]">
            @for (log of logs(); track log.id) {
              <article class="p-4 space-y-3">
                <div class="flex items-start justify-between gap-3">
                  <div class="min-w-0">
                    <p class="text-sm font-semibold text-white truncate">
                      {{ log.cliente_nombre || 'Sin cliente asociado' }}
                    </p>
                    <p class="font-mono text-[11px] text-zinc-500 mt-0.5">
                      {{ log.created_at | date: 'dd/MM/yyyy HH:mm:ss' }}
                    </p>
                  </div>
                  @if (log.firma_valida) {
                    <span class="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300 shrink-0">
                      Válida · {{ log.http_status }}
                    </span>
                  } @else {
                    <span class="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-xs font-medium text-red-300 shrink-0">
                      Inválida · {{ log.http_status }}
                    </span>
                  }
                </div>

                <div class="flex items-center justify-between rounded-lg bg-[#09090B] border border-white/[0.06] px-3 py-2 text-xs">
                  <div>
                    <span class="block text-[11px] text-zinc-500">Folio de rastreo</span>
                    <span class="font-mono text-zinc-200 tabular-nums">{{ log.folio_rastreo || '—' }}</span>
                  </div>
                  <div class="text-right">
                    <span class="block text-[11px] text-zinc-500">Monto</span>
                    <span class="font-mono font-semibold text-emerald-400 tabular-nums">
                      @if (log.monto !== null && log.monto !== undefined) {
                        {{ log.monto | currency: 'MXN' : 'symbol-narrow' : '1.2-2' }}
                      } @else {
                        —
                      }
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  (click)="openDrawer(log)"
                  class="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors"
                >
                  Inspeccionar encabezados y JSON
                </button>
              </article>
            }
          </div>

          <!-- Desktop Table (1024px+) -->
          <div class="hidden lg:block overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-white/[0.08] text-xs font-medium text-zinc-400 bg-white/[0.015]">
                  <th class="px-5 py-3.5">Fecha / Hora</th>
                  <th class="px-4 py-3.5">Cliente</th>
                  <th class="px-4 py-3.5 text-right">Monto (MXN)</th>
                  <th class="px-4 py-3.5">Folio de rastreo CoDi®</th>
                  <th class="px-4 py-3.5">Firma criptográfica</th>
                  <th class="px-4 py-3.5">HTTP</th>
                  <th class="px-5 py-3.5 text-right">Detalle</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-white/[0.06] text-sm">
                @for (log of logs(); track log.id) {
                  <tr class="hover:bg-white/[0.02] transition-colors">
                    <td class="px-5 py-3.5 font-mono text-xs text-zinc-300 tabular-nums whitespace-nowrap">
                      {{ log.created_at | date: 'dd/MM/yyyy HH:mm:ss' }}
                    </td>

                    <td class="px-4 py-3.5">
                      <div class="font-medium text-zinc-100">
                        {{ log.cliente_nombre || 'Sin cliente asociado' }}
                      </div>
                      <div class="font-mono text-[11px] text-zinc-500">
                        {{ log.event_type || 'desconocido' }}
                      </div>
                    </td>

                    <td class="px-4 py-3.5 text-right font-mono font-medium tabular-nums whitespace-nowrap text-zinc-100">
                      @if (log.monto !== null && log.monto !== undefined) {
                        {{ log.monto | currency: 'MXN' : 'symbol-narrow' : '1.2-2' }}
                      } @else {
                        <span class="text-zinc-600">—</span>
                      }
                    </td>

                    <td class="px-4 py-3.5 font-mono text-xs text-zinc-300 tabular-nums whitespace-nowrap">
                      {{ log.folio_rastreo || '—' }}
                    </td>

                    <td class="px-4 py-3.5 whitespace-nowrap">
                      @if (log.firma_valida) {
                        <span
                          class="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300"
                        >
                          <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                          Válida
                        </span>
                      } @else {
                        <span
                          class="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-xs font-medium text-red-300"
                        >
                          <span class="h-1.5 w-1.5 rounded-full bg-red-400"></span>
                          Inválida
                        </span>
                      }
                    </td>

                    <td class="px-4 py-3.5 whitespace-nowrap">
                      <span
                        class="inline-flex rounded-md px-2 py-0.5 font-mono text-xs font-semibold tabular-nums"
                        [class]="log.http_status >= 200 && log.http_status < 300 ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300'"
                      >
                        {{ log.http_status }}
                      </span>
                    </td>

                    <td class="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        (click)="openDrawer(log)"
                        class="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.1] transition-colors"
                      >
                        Ver JSON
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>
    </div>

    <!-- Payload JSON Inspector Drawer -->
    @if (selectedLog(); as log) {
      <div
        class="fixed inset-0 z-40 flex justify-end bg-black/70 backdrop-blur-sm"
        (click)="closeDrawer()"
      >
        <aside
          class="h-full w-full max-w-xl bg-[#0D0D10] border-l border-white/10 flex flex-col justify-between overflow-hidden"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
            <div>
              <h2 class="text-base font-semibold text-white">Inspección de evento #{{ log.id }}</h2>
              <p class="text-xs font-mono text-zinc-400 mt-0.5">
                {{ log.created_at | date: 'dd/MM/yyyy HH:mm:ss' }} · HTTP {{ log.http_status }}
              </p>
            </div>
            <button
              type="button"
              (click)="closeDrawer()"
              class="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
              aria-label="Cerrar panel"
            >
              <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
              </svg>
            </button>
          </div>

          <div class="flex-1 overflow-y-auto p-6 space-y-5">
            <!-- Verification Banner -->
            <div
              class="rounded-xl border px-4 py-3 text-xs"
              [class]="log.firma_valida ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200' : 'border-red-500/30 bg-red-500/10 text-red-200'"
            >
              <p class="font-semibold">
                {{ log.firma_valida ? 'Firma Standard Webhooks verificada correctamente' : 'Verificación criptográfica rechazada' }}
              </p>
              @if (log.error_detail) {
                <p class="mt-1 opacity-90 font-mono">{{ log.error_detail }}</p>
              }
            </div>

            <!-- Headers -->
            <div>
              <h3 class="text-xs font-semibold text-zinc-300 mb-2">Encabezados de firma</h3>
              <pre
                class="rounded-xl border border-white/[0.08] bg-[#09090B] p-4 text-xs font-mono text-zinc-300 overflow-x-auto leading-relaxed"
              >{{ formatJson(log.headers_json) }}</pre>
            </div>

            <!-- Payload -->
            <div>
              <div class="flex items-center justify-between mb-2">
                <h3 class="text-xs font-semibold text-zinc-300">Payload JSON recibido</h3>
                <button
                  type="button"
                  (click)="copyPayload(log)"
                  class="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:bg-white/[0.1] transition-colors"
                >
                  Copiar JSON
                </button>
              </div>
              <pre
                class="rounded-xl border border-white/[0.08] bg-[#09090B] p-4 text-xs font-mono text-emerald-300/95 overflow-x-auto leading-relaxed"
              >{{ formatJson(log.payload_json) }}</pre>
            </div>
          </div>
        </aside>
      </div>
    }
  `,
})
export class BitacoraComponent implements OnInit {
  private readonly api = inject(KobraApiService);
  private readonly realtime = inject(RealtimeService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal<boolean>(true);
  readonly logs = signal<WebhookLog[]>([]);
  readonly selectedLog = signal<WebhookLog | null>(null);

  readonly verifiedCount = computed(() => this.logs().filter((l) => l.firma_valida && l.http_status === 200).length);
  readonly rejectedCount = computed(() => this.logs().filter((l) => !l.firma_valida).length);
  readonly latestFolio = computed(
    () => this.logs().find((l) => l.firma_valida && l.folio_rastreo)?.folio_rastreo ?? null
  );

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
