import { Component, inject } from '@angular/core';
import { ToastService, ToastType } from '../../../core/services/toast-service';

@Component({
  selector: 'sg-toast-host',
  template: `
    <div class="sg-toasts" aria-live="polite">
      @for (t of toast.toasts(); track t.id) {
        <div
          class="sg-toast"
          [class]="'sg-toast--' + t.type"
          [attr.role]="t.type === 'error' ? 'alert' : 'status'"
        >
          <i class="bi" [class]="icons[t.type]" aria-hidden="true"></i>
          <span class="flex-grow-1">{{ t.message }}</span>
          <button type="button" class="sg-x" aria-label="إغلاق" (click)="toast.dismiss(t.id)">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .sg-toasts {
      position: fixed;
      bottom: 1.25rem;
      inset-inline-end: 1.25rem;
      z-index: 1100;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      width: min(360px, calc(100vw - 2.5rem));
      pointer-events: none;
    }
    .sg-toast {
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.75rem 1rem;
      font-size: 0.9rem;
      background: #fff;
      border-radius: 0.6rem;
      border-inline-start: 4px solid var(--c);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
      animation: sg-toast-in 0.25s ease-out;
    }
    .sg-toast--success {
      --c: #2fb344;
    }
    .sg-toast--error {
      --c: #d6336c;
    }
    .sg-toast--info {
      --c: var(--sg-teal);
    }
    .sg-toast > i:first-child {
      color: var(--c);
      font-size: 1.2rem;
    }

    .sg-x {
      border: 0;
      background: transparent;
      padding: 0;
      line-height: 1;
      color: var(--sg-muted);
    }
    .sg-x:hover {
      color: var(--sg-navy);
    }

    @keyframes sg-toast-in {
      from {
        opacity: 0;
        transform: translateY(12px);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .sg-toast {
        animation: none;
      }
    }
  `,
})
export class ToastHost {
  protected readonly toast = inject(ToastService);

  protected readonly icons: Record<ToastType, string> = {
    success: 'bi-check-circle-fill',
    error: 'bi-exclamation-triangle-fill',
    info: 'bi-info-circle-fill',
  };
}
