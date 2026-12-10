import { Component, OnInit, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { KobraLogoComponent } from '../components/kobra-logo.component';
import { RealtimeService } from '../services/realtime.service';

@Component({
  selector: 'kbr-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, KobraLogoComponent],
  template: `
    <div class="min-h-[100dvh] bg-[#09090B] text-zinc-50 flex flex-col lg:flex-row">
      <!-- Desktop Sidebar / Mobile Sticky Header -->
      <aside
        class="sticky top-0 z-30 w-full lg:w-64 lg:h-[100dvh] shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#0B0B0E]/95 backdrop-blur flex flex-col justify-between"
      >
        <div>
          <!-- Brand Header -->
          <div class="flex items-center justify-between px-4 sm:px-5 py-3.5 lg:py-5 border-b border-white/[0.06]">
            <a routerLink="/" class="flex items-center gap-2.5 group">
              <div class="h-8 w-8 rounded-lg bg-[#111114] border border-white/10 flex items-center justify-center shrink-0">
                <kbr-logo variant="mark" size="sm" />
              </div>
              <div class="flex flex-col">
                <span class="text-[15px] font-bold tracking-tight text-white leading-none">Kobra</span>
                <span class="text-[11px] text-zinc-500 mt-0.5 leading-none">Cobranza instantánea</span>
              </div>
            </a>

            <!-- Mobile right controls -->
            <div class="flex lg:hidden items-center gap-2.5">
              <div class="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#111114] px-2.5 py-1 text-[11px] font-medium">
                <span
                  class="h-1.5 w-1.5 rounded-full"
                  [class.bg-emerald-400]="realtime.connected()"
                  [class.bg-amber-400]="!realtime.connected()"
                ></span>
                <span [class.text-zinc-300]="realtime.connected()" [class.text-zinc-500]="!realtime.connected()">
                  {{ realtime.connected() ? 'Sincronizado' : 'Conectando' }}
                </span>
              </div>
              <a
                routerLink="/"
                class="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-zinc-300 hover:text-white"
              >
                Inicio
              </a>
            </div>
          </div>

          <!-- Desktop Sidebar Navigation -->
          <nav class="hidden lg:flex flex-col gap-1 p-3" aria-label="Navegación principal">
            <a
              routerLink="/dashboard"
              routerLinkActive="bg-white/[0.08] text-white border-white/[0.1]"
              [routerLinkActiveOptions]="{ exact: true }"
              class="flex items-center gap-2.5 rounded-lg border border-transparent px-3 py-2.5 text-sm font-medium text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04] transition-colors"
            >
              <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
              </svg>
              <span>Resumen</span>
            </a>

            <a
              routerLink="/clientes"
              routerLinkActive="bg-white/[0.08] text-white border-white/[0.1]"
              class="flex items-center gap-2.5 rounded-lg border border-transparent px-3 py-2.5 text-sm font-medium text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04] transition-colors"
            >
              <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
              </svg>
              <span>Clientes</span>
            </a>

            <a
              routerLink="/bitacora"
              routerLinkActive="bg-white/[0.08] text-white border-white/[0.1]"
              class="flex items-center gap-2.5 rounded-lg border border-transparent px-3 py-2.5 text-sm font-medium text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04] transition-colors"
            >
              <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
              </svg>
              <span>Bitácora</span>
            </a>

            <div class="my-2 border-t border-white/[0.06]"></div>

            <a
              routerLink="/mi-acceso/kbr-sofia-demo01"
              target="_blank"
              class="flex items-center justify-between rounded-lg border border-transparent px-3 py-2 text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-colors"
            >
              <span>Ver pase móvil ($1.00)</span>
              <svg class="h-3.5 w-3.5 text-zinc-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
              </svg>
            </a>
          </nav>
        </div>

        <!-- Desktop Status Footer -->
        <div class="hidden lg:block p-4 border-t border-white/[0.06]">
          <div class="rounded-xl bg-[#111114] border border-white/[0.07] px-3.5 py-3">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-medium text-zinc-400">Estado del sistema</span>
              <span class="flex items-center gap-1.5 text-[11px] font-medium whitespace-nowrap">
                <span
                  class="h-1.5 w-1.5 rounded-full"
                  [class.bg-emerald-400]="realtime.connected()"
                  [class.bg-amber-400]="!realtime.connected()"
                ></span>
                <span [class.text-emerald-400]="realtime.connected()" [class.text-amber-400]="!realtime.connected()">
                  {{ realtime.connected() ? 'Sincronizado' : 'Conectando' }}
                </span>
              </span>
            </div>
            <p class="mt-1 text-[11px] text-zinc-500">
              Cobros CoDi® · 0% comisión
            </p>
          </div>
        </div>
      </aside>

      <!-- Main Workspace Content -->
      <main class="flex-1 min-w-0 pb-24 lg:pb-8">
        <div class="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
          <router-outlet />
        </div>
      </main>

      <!-- Mobile & Tablet Fixed Bottom Navigation Bar -->
      <nav
        class="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-white/[0.09] bg-[#0B0B0E]/95 backdrop-blur-md px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
        aria-label="Navegación móvil"
      >
        <div class="mx-auto max-w-md grid grid-cols-4 gap-1">
          <a
            routerLink="/dashboard"
            routerLinkActive="text-emerald-400 bg-emerald-500/10"
            [routerLinkActiveOptions]="{ exact: true }"
            class="flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-medium text-zinc-400 transition-colors"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
            </svg>
            <span>Resumen</span>
          </a>

          <a
            routerLink="/clientes"
            routerLinkActive="text-emerald-400 bg-emerald-500/10"
            class="flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-medium text-zinc-400 transition-colors"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
            </svg>
            <span>Clientes</span>
          </a>

          <a
            routerLink="/bitacora"
            routerLinkActive="text-emerald-400 bg-emerald-500/10"
            class="flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-medium text-zinc-400 transition-colors"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
            </svg>
            <span>Bitácora</span>
          </a>

          <a
            routerLink="/mi-acceso/kbr-sofia-demo01"
            class="flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-medium text-zinc-400 hover:text-white transition-colors"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 3.75 9.375v-4.5ZM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 0 1-1.125-1.125v-4.5ZM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 13.5 9.375v-4.5Z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 14.625h2.25v2.25H13.5v-2.25Zm4.5 0h2.25v2.25H18v-2.25Zm-4.5 4.5h2.25v2.25H13.5v-2.25Zm4.5 0h2.25v2.25H18v-2.25Z" />
            </svg>
            <span>Pase</span>
          </a>
        </div>
      </nav>
    </div>
  `,
})
export class AdminLayoutComponent implements OnInit {
  readonly realtime = inject(RealtimeService);

  ngOnInit(): void {
    this.realtime.connectGlobal();
  }
}
