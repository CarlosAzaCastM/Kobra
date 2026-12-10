import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Cliente, Cobro, EstatusCliente } from '../../models/kobra.models';
import { KobraApiService } from '../../services/kobra-api.service';
import { RealtimeService } from '../../services/realtime.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'kbr-clientes',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule],
  templateUrl: './clientes.component.html',
  styleUrl: './clientes.component.css',
})
export class ClientesComponent implements OnInit {
  private readonly api = inject(KobraApiService);
  private readonly realtime = inject(RealtimeService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly statusTabs: Array<'Todos' | EstatusCliente> = ['Todos', 'Activo', 'Por vencer', 'Vencido'];
  readonly loading = signal<boolean>(true);
  readonly clientes = signal<Cliente[]>([]);
  readonly searchTerm = signal<string>('');
  readonly selectedStatus = signal<'Todos' | EstatusCliente>('Todos');
  readonly busyActionId = signal<number | null>(null);
  readonly activeQrModal = signal<{ cliente: Cliente; cobro: Cobro } | null>(null);

  readonly filteredClientes = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const status = this.selectedStatus();
    return this.clientes().filter((c) => {
      const matchesStatus = status === 'Todos' || c.estatus === status;
      const matchesQuery =
        !query ||
        c.nombre.toLowerCase().includes(query) ||
        c.plan_servicio.toLowerCase().includes(query) ||
        (c.email?.toLowerCase().includes(query) ?? false);
      return matchesStatus && matchesQuery;
    });
  });

  ngOnInit(): void {
    this.fetchClientes();
    this.realtime
      .connectGlobal()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((msg) => {
        if (
          msg.event === 'pago_conciliado' ||
          msg.event === 'cliente_actualizado' ||
          msg.event === 'cobro_generado'
        ) {
          this.fetchClientes(false);
          if (msg.event === 'pago_conciliado') {
            const modal = this.activeQrModal();
            if (modal && modal.cliente.id === Number(msg['cliente_id'])) {
              this.activeQrModal.set(null);
            }
          }
        }
      });
  }

  private fetchClientes(showLoader = true): void {
    if (showLoader) this.loading.set(true);
    this.api.getClientes().subscribe({
      next: (list) => {
        this.clientes.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.show('Error al cargar clientes', 'danger', 'Revisa la conexión con el servidor.');
      },
    });
  }

  simularVencimiento(cliente: Cliente): void {
    this.busyActionId.set(cliente.id);
    this.api.simularVencimiento(cliente.id).subscribe({
      next: (updated) => {
        this.clientes.update((list) => list.map((c) => (c.id === updated.id ? updated : c)));
        this.busyActionId.set(null);
        this.toast.show(
          'Vencimiento simulado',
          'warning',
          `${updated.nombre} ahora tiene estatus Vencido y pase bloqueado.`
        );
      },
      error: () => {
        this.busyActionId.set(null);
        this.toast.show('No se pudo simular vencimiento', 'danger');
      },
    });
  }

  generarCobroCodi(cliente: Cliente): void {
    this.busyActionId.set(cliente.id);
    this.api.generarCobroCodi(cliente.id).subscribe({
      next: (cobro) => {
        this.busyActionId.set(null);
        this.clientes.update((list) =>
          list.map((c) => (c.id === cliente.id ? { ...c, cobro_pendiente: cobro } : c))
        );
        this.activeQrModal.set({ cliente, cobro });
        this.toast.show(
          'Cobro CoDi generado',
          'success',
          `Orden por $${Number(cobro.monto).toFixed(2)} MXN lista para escanear.`
        );
      },
      error: (err) => {
        this.busyActionId.set(null);
        const detail = err?.error?.detail ?? 'Error al generar orden CoDi.';
        this.toast.show('No se pudo generar el cobro', 'danger', detail);
      },
    });
  }

  closeQrModal(): void {
    this.activeQrModal.set(null);
  }

  buildPassPath(token: string): string {
    return `/mi-acceso/${token}`;
  }

  async copyPassUrl(cliente: Cliente): Promise<void> {
    const fullUrl = `${window.location.origin}/mi-acceso/${cliente.access_token}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      this.toast.show('Enlace copiado', 'info', fullUrl);
    } catch {
      this.toast.show('Copia el enlace manualmente', 'info', fullUrl);
    }
  }

  statusBadgeClass(estatus: EstatusCliente): string {
    switch (estatus) {
      case 'Activo':
        return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300';
      case 'Por vencer':
        return 'border-amber-500/30 bg-amber-500/10 text-amber-300';
      case 'Vencido':
        return 'border-red-500/30 bg-red-500/10 text-red-300';
    }
  }

  statusDotClass(estatus: EstatusCliente): string {
    switch (estatus) {
      case 'Activo':
        return 'bg-emerald-400';
      case 'Por vencer':
        return 'bg-amber-400';
      case 'Vencido':
        return 'bg-red-400';
    }
  }
}
