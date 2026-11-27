import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { AccesoCliente, Cobro } from '../../models/kobra.models';
import { KobraApiService } from '../../services/kobra-api.service';
import { RealtimeService } from '../../services/realtime.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'kbr-mi-acceso',
  standalone: true,
  imports: [CurrencyPipe, DatePipe],
  template: `
    <div
      class="min-h-screen w-full transition-colors duration-700 ease-out flex flex-col items-center justify-between px-4 py-5 sm:py-8"
      [class]="loading() || notFound() ? 'bg-[#09090B]' : isBlocked() ? 'bg-[#991B1B]' : 'bg-[#065F46]'"
    >
      <!-- Top Brand + Live Signal -->
      <header class="w-full max-w-md flex items-center justify-between">
        <div class="flex items-center gap-2">
          <div class="h-8 w-8 rounded-lg bg-black/25 border border-white/20 flex items-center justify-center">
            <svg class="h-4 w-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13 3L4 14h7l-1 7 9-11h-7l1-7z" />
            </svg>
          </div>
          <span class="text-base font-bold tracking-tight text-white">Kobra</span>
        </div>

        <div class="inline-flex items-center gap-1.5 rounded-full bg-black/25 border border-white/15 px-3 py-1 text-xs font-mono text-white/90">
          <span class="h-2 w-2 rounded-full bg-white animate-pulse"></span>
          <span>En vivo</span>
        </div>
      </header>

      <!-- Main Mobile Pass Surface -->
      <main class="w-full max-w-md my-auto py-6">
        @if (loading()) {
          <div class="rounded-3xl bg-[#111114] border border-white/10 p-6 space-y-5 animate-pulse">
            <div class="mx-auto h-14 w-14 rounded-2xl bg-white/10"></div>
            <div class="mx-auto h-6 w-48 rounded bg-white/10"></div>
            <div class="mx-auto h-56 w-56 rounded-2xl bg-white/10"></div>
            <div class="h-11 w-full rounded-xl bg-white/10"></div>
          </div>
        } @else if (notFound()) {
          <div class="rounded-3xl bg-[#111114] border border-white/10 p-8 text-center">
            <p class="text-lg font-semibold text-white">Pase digital no encontrado</p>
            <p class="mt-2 text-sm text-zinc-400">
              Verifica que el enlace proporcionado por tu gimnasio o espacio sea correcto.
            </p>
          </div>
        } @else {
          @if (acceso(); as a) {
          <!-- STATE 1: BLOQUEADO (VENCIDO) -->
          @if (isBlocked()) {
            <article
              class="rounded-3xl bg-[#111114]/95 border border-red-400/35 overflow-hidden shadow-2xl transition-all duration-500"
            >
              <!-- High-contrast Crimson Alert Header -->
              <div class="bg-[#EF4444] px-6 py-6 text-center text-white">
                <div
                  class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#991B1B]/60 border border-white/25"
                >
                  <svg class="h-8 w-8 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"
                    />
                  </svg>
                </div>

                <h1 class="mt-3.5 text-xl font-extrabold tracking-tight leading-tight">
                  ACCESO BLOQUEADO
                </h1>
                <p class="mt-1 text-sm font-medium text-red-50">
                  Adeudo pendiente
                </p>
              </div>

              <!-- Payment Body -->
              <div class="p-6 space-y-5">
                <div class="flex items-center justify-between border-b border-white/[0.08] pb-4">
                  <div class="min-w-0 pr-3">
                    <p class="text-base font-semibold text-white truncate">{{ a.nombre }}</p>
                    <p class="text-xs text-zinc-400 truncate mt-0.5">{{ a.plan_servicio }}</p>
                  </div>
                  <div class="text-right shrink-0">
                    <span class="block text-[11px] text-zinc-400">Monto a pagar</span>
                    <span class="font-mono text-2xl font-bold text-red-400 tabular-nums">
                      {{ (a.cobro_pendiente?.monto ?? a.monto) | currency: 'MXN' : 'symbol-narrow' : '1.2-2' }}
                    </span>
                    <span class="font-mono text-[11px] text-zinc-500 ml-1">MXN</span>
                  </div>
                </div>

                @if (a.cobro_pendiente; as cobro) {
                  <!-- High-res CoDi QR Card -->
                  <div class="rounded-2xl bg-white p-4 text-center">
                    @if (cobro.qr_image_data) {
                      <img
                        [src]="cobro.qr_image_data"
                        alt="Código QR CoDi"
                        class="mx-auto h-56 w-56 object-contain"
                      />
                    }
                    <p class="mt-2 text-xs font-semibold text-zinc-900">
                      Escanea con tu app bancaria vía CoDi
                    </p>
                    <p class="text-[11px] text-zinc-500 mt-0.5">
                      Tu acceso se reactiva al instante al confirmar el pago · $0 comisión
                    </p>
                  </div>

                  <div class="flex items-center justify-between rounded-xl bg-white/[0.04] border border-white/[0.08] px-4 py-3 text-xs">
                    <div>
                      <span class="text-zinc-500 block">Referencia CoDi</span>
                      <span class="font-mono text-sm font-semibold text-white tabular-nums">
                        {{ cobro.num_ref || cobro.pey_codi_qr_id || '—' }}
                      </span>
                    </div>
                    <button
                      type="button"
                      (click)="copyReference(cobro)"
                      class="rounded-lg bg-red-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-400 transition-colors"
                    >
                      Copiar referencia
                    </button>
                  </div>
                } @else {
                  <div class="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center space-y-2">
                    <p class="text-sm font-medium text-zinc-200">
                      Esperando orden de cobro CoDi
                    </p>
                    <p class="text-xs text-zinc-400 leading-relaxed">
                      Solicita en recepción generar tu código CoDi. Aparecerá automáticamente en esta pantalla en cuanto se emita.
                    </p>
                  </div>
                }

                <p class="text-center text-[11px] text-zinc-500">
                  Escuchando confirmación bancaria en tiempo real · Sin recargar pantalla
                </p>
              </div>
            </article>
          } @else {
            <!-- STATE 2: ACCESO ACTIVO (LIBERADO EN VIVO) -->
            <article
              class="rounded-3xl bg-[#111114]/95 border border-emerald-400/40 overflow-hidden shadow-2xl animate-scale-pop"
            >
              <!-- Vivid Emerald Header -->
              <div class="bg-[#10B981] px-6 py-6 text-center text-zinc-950">
                <div
                  class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#065F46] text-white shadow-inner"
                >
                  <svg class="h-9 w-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8">
                    <path
                      class="animate-check-draw"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M4.5 12.75l6 6 9-13.5"
                    />
                  </svg>
                </div>

                <h1 class="mt-3.5 text-2xl font-extrabold tracking-tight text-white">
                  ACCESO ACTIVO
                </h1>
                <p class="mt-1 text-sm font-semibold text-emerald-950">
                  {{ justUnlocked() ? 'Pago confirmado al instante' : 'Membresía vigente · Bienvenido' }}
                </p>
              </div>

              <!-- Digital Entry Pass Body -->
              <div class="p-6 space-y-5">
                <div class="flex items-start justify-between border-b border-white/[0.08] pb-4">
                  <div class="min-w-0 pr-3">
                    <p class="text-lg font-bold text-white truncate">{{ a.nombre }}</p>
                    <p class="text-xs text-zinc-400 truncate mt-0.5">{{ a.plan_servicio }}</p>
                  </div>
                  <div class="text-right shrink-0">
                    <span class="block text-[11px] text-zinc-400">Vigencia hasta</span>
                    <span class="font-mono text-sm font-semibold text-emerald-400 tabular-nums">
                      {{ a.fecha_corte | date: 'dd MMM yyyy' : 'UTC' }}
                    </span>
                  </div>
                </div>

                <!-- Dynamic Entry Pass QR -->
                <div class="rounded-2xl bg-white p-4 text-center">
                  <img
                    [src]="a.pass_qr_image"
                    alt="Pase digital de entrada"
                    class="mx-auto h-52 w-52 object-contain"
                  />
                  <p class="mt-2 text-xs font-semibold text-zinc-900">
                    Presenta este pase en el lector de entrada
                  </p>
                </div>

                <!-- Live Clock + Last Verified Folio -->
                <div class="grid grid-cols-2 gap-3 rounded-xl bg-white/[0.04] border border-white/[0.08] p-3.5">
                  <div>
                    <span class="block text-[11px] text-zinc-400">Reloj en vivo</span>
                    <span class="font-mono text-lg font-semibold text-white tabular-nums">
                      {{ liveClock() | date: 'HH:mm:ss' }}
                    </span>
                  </div>
                  <div class="text-right">
                    <span class="block text-[11px] text-zinc-400">Último folio CoDi</span>
                    <span class="font-mono text-xs font-medium text-emerald-300 tabular-nums break-all">
                      {{ a.ultimo_folio_rastreo || 'Vigente' }}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          }
          }
        }
      </main>

      <!-- Subtle Footer -->
      <footer class="w-full max-w-md text-center text-[11px] text-white/70 font-mono">
        Pase verificado por Kobra · {{ token() }}
      </footer>
    </div>
  `,
})
export class MiAccesoComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(KobraApiService);
  private readonly realtime = inject(RealtimeService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly token = signal<string>('');
  readonly loading = signal<boolean>(true);
  readonly notFound = signal<boolean>(false);
  readonly acceso = signal<AccesoCliente | null>(null);
  readonly justUnlocked = signal<boolean>(false);
  readonly liveClock = signal<Date>(new Date());

  readonly isBlocked = computed(() => this.acceso()?.estatus === 'Vencido');

  ngOnInit(): void {
    // Live ticking clock every second for dynamic entry pass verification
    const timer = setInterval(() => this.liveClock.set(new Date()), 1000);
    this.destroyRef.onDestroy(() => clearInterval(timer));

    const routeToken = this.route.snapshot.paramMap.get('token') ?? '';
    this.token.set(routeToken);

    if (!routeToken) {
      this.loading.set(false);
      this.notFound.set(true);
      return;
    }

    this.loadAccessPass(routeToken);
    this.listenRealtime(routeToken);
  }

  private loadAccessPass(token: string, showSpinner = true): void {
    if (showSpinner) this.loading.set(true);
    this.api.getAccesoCliente(token).subscribe({
      next: (data) => {
        this.acceso.set(data);
        this.loading.set(false);
        this.notFound.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.notFound.set(true);
      },
    });
  }

  private listenRealtime(token: string): void {
    this.realtime
      .watchToken(token)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((msg) => {
        if (msg.event === 'pago_conciliado') {
          this.justUnlocked.set(true);
          this.acceso.update((prev) =>
            prev
              ? {
                  ...prev,
                  estatus: 'Activo',
                  fecha_corte: String(msg['fecha_corte'] ?? prev.fecha_corte),
                  cobro_pendiente: null,
                  ultimo_folio_rastreo: String(msg['folio_rastreo'] ?? prev.ultimo_folio_rastreo ?? ''),
                  ultima_conciliacion: String(msg['paid_at'] ?? new Date().toISOString()),
                }
              : prev
          );
          // Refresh fresh pass QR image with updated expiration date
          this.loadAccessPass(token, false);
          this.toast.show('Acceso reactivado', 'success', 'Tu pago CoDi fue confirmado al instante.');
        } else if (msg.event === 'cliente_actualizado') {
          this.justUnlocked.set(false);
          this.loadAccessPass(token, false);
        } else if (msg.event === 'cobro_generado') {
          const newCobro = msg['cobro'] as Cobro | undefined;
          if (newCobro) {
            this.acceso.update((prev) => (prev ? { ...prev, cobro_pendiente: newCobro } : prev));
            this.toast.show('Nuevo QR CoDi disponible', 'info', 'Escanea el código para reactivar tu acceso.');
          } else {
            this.loadAccessPass(token, false);
          }
        }
      });
  }

  async copyReference(cobro: Cobro): Promise<void> {
    const value = cobro.num_ref || cobro.pey_codi_qr_id || cobro.qr_payload || '';
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      this.toast.show('Referencia copiada', 'info', value);
    } catch {
      this.toast.show('Referencia', 'info', value);
    }
  }
}
