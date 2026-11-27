import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './layout/admin-layout.component';

export const routes: Routes = [
  {
    path: 'mi-acceso/:token',
    loadComponent: () =>
      import('./pages/mi-acceso/mi-acceso.component').then((m) => m.MiAccesoComponent),
    title: 'Kobra — Pase digital',
  },
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
        title: 'Kobra — Dashboard en vivo',
      },
      {
        path: 'clientes',
        loadComponent: () =>
          import('./pages/clientes/clientes.component').then((m) => m.ClientesComponent),
        title: 'Kobra — Clientes y cortes',
      },
      {
        path: 'bitacora',
        loadComponent: () =>
          import('./pages/bitacora/bitacora.component').then((m) => m.BitacoraComponent),
        title: 'Kobra — Bitácora de auditoría',
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
