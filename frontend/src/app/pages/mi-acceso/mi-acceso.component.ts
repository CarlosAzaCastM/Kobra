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
  templateUrl: './mi-acceso.component.html',
  styleUrl: './mi-acceso.component.css',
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
