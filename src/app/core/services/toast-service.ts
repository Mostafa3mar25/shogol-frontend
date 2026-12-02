import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  type: ToastType;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();

  private readonly _toasts = signal<Toast[]>([]);
  readonly toasts = this._toasts.asReadonly();

  success(message: string, ms = 3000): void {
    this.show('success', message, ms);
    
  }

  error(message: string, ms = 5000): void {
    this.show('error', message, ms);
  }

  info(message: string, ms = 3000): void {
    this.show('info', message, ms);
  }

  dismiss(id: number): void {
    clearTimeout(this.timers.get(id)); // لو اتقفلت يدوياً نلغي مؤقتها
    this.timers.delete(id);
    this._toasts.update((list) => list.filter((t) => t.id !== id));
  }

  private show(type: ToastType, message: string, ms: number): void {
    const id = this.nextId++;
    this._toasts.update((list) => [...list, { id, type, message }]);
    this.timers.set(
      id,
      setTimeout(() => this.dismiss(id), ms),
    );
  }
}
