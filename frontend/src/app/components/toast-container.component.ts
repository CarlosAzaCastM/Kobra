import { Component, inject } from '@angular/core';
import { ToastItem, ToastService } from '../services/toast.service';

@Component({
  selector: 'kbr-toast-container',
  standalone: true,
  templateUrl: './toast-container.component.html',
  styleUrl: './toast-container.component.css',
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);

  borderClass(variant: ToastItem['variant']): string {
    switch (variant) {
      case 'success':
        return 'border-emerald-500/40';
      case 'danger':
        return 'border-red-500/40';
      case 'warning':
        return 'border-amber-500/40';
      default:
        return 'border-white/15';
    }
  }

  dotClass(variant: ToastItem['variant']): string {
    switch (variant) {
      case 'success':
        return 'bg-emerald-400';
      case 'danger':
        return 'bg-red-400';
      case 'warning':
        return 'bg-amber-400';
      default:
        return 'bg-zinc-300';
    }
  }
}
