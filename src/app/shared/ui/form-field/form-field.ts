import { Component, computed, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';
import { of, startWith, switchMap } from 'rxjs';

const DEFAULT_MESSAGES: Record<string, string> = {
  required: 'هذا الحقل مطلوب',
  email: 'اكتب بريد إلكتروني صحيح',
  minlength: 'القيمة أقصر من المطلوب',
  maxlength: 'القيمة أطول من المطلوب',
  pattern: 'الصيغة غير صحيحة',
};

@Component({
  selector: 'sg-form-field',
  host: { class: 'd-block mb-3' },
  template: `
    <label class="sg-label" [attr.for]="forId()">
      {{ label() }}
      @if (required()) {
        <span class="text-danger">*</span>
      }
    </label>

    <ng-content />

    @if (error(); as e) {
      <div class="sg-error" role="alert">{{ e }}</div>
    } @else if (hint()) {
      <div class="sg-hint">{{ hint() }}</div>
    }
  `,
  styles: `
    .sg-label {
      display: block;
      margin-bottom: 0.4rem;
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--sg-navy);
    }
    .sg-error {
      margin-top: 0.35rem;
      font-size: 0.8rem;
      color: var(--bs-danger, #dc3545);
    }
    .sg-hint {
      margin-top: 0.35rem;
      font-size: 0.8rem;
      color: var(--sg-muted);
    }
  `,
})
export class FormField {
  readonly label = input.required<string>();
  readonly control = input<AbstractControl | null>(null);
  readonly forId = input<string>();
  readonly required = input(false);
  readonly hint = input<string>();
  /** رسائل مخصصة حسب نوع الخطأ: { required: '...', pattern: '...' } */
  readonly messages = input<Record<string, string>>({});

  // أي حدث على الـ control (لمس، تغيير قيمة، reset) يعيد حساب الخطأ
  private readonly tick = toSignal(
    toObservable(this.control).pipe(
      switchMap((c) => (c ? c.events.pipe(startWith(null)) : of(null))),
    ),
    { initialValue: null },
  );

  protected readonly error = computed(() => {
    this.tick();
    const c = this.control();
    if (!c || !c.invalid || !(c.touched || c.dirty)) return null;
    const key = Object.keys(c.errors ?? {})[0];
    return this.messages()[key] ?? DEFAULT_MESSAGES[key] ?? 'القيمة غير صحيحة';
  });
}
