import { Component, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'sg-password-input',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PasswordInput), multi: true },
  ],
  template: `
    <div class="sg-pass">
      <input
        #el
        dir="ltr"
        [type]="visible() ? 'text' : 'password'"
        [attr.id]="inputId()"
        [attr.autocomplete]="autocomplete()"
        [placeholder]="placeholder()"
        [value]="value()"
        [disabled]="disabled()"
        (input)="onInput(el.value)"
        (blur)="onTouched()"
      />
      <button
        type="button"
        class="sg-eye"
        (click)="visible.set(!visible())"
        [attr.aria-label]="visible() ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'"
        [attr.aria-pressed]="visible()"
      >
        <i class="bi" [class]="visible() ? 'bi-eye-slash' : 'bi-eye'"></i>
      </button>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .sg-pass {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: var(--sg-bg);
      border: 1px solid var(--sg-border);
      border-radius: 0.6rem;
      padding: 0.15rem 0.9rem;
    }
    .sg-pass:focus-within {
      border-color: var(--sg-teal);
      box-shadow: 0 0 0 0.2rem rgba(30, 170, 173, 0.15);
    }
    input {
      flex: 1;
      min-width: 0;
      border: 0;
      outline: 0;
      background: transparent;
      padding: 0.5rem 0;
      text-align: right;
    }
    .sg-eye {
      border: 0;
      background: transparent;
      color: var(--sg-muted);
      padding: 0.25rem;
      line-height: 1;
    }
    .sg-eye:hover {
      color: var(--sg-navy);
    }
    :host(.ng-invalid.ng-touched) .sg-pass {
      border-color: var(--bs-danger, #dc3545);
    }
  `,
})
export class PasswordInput implements ControlValueAccessor {
  readonly inputId = input<string>();
  readonly autocomplete = input<'current-password' | 'new-password'>('current-password');
  readonly placeholder = input('••••••••');

  protected readonly value = signal('');
  protected readonly disabled = signal(false);
  protected readonly visible = signal(false);

  private onChange: (v: string) => void = () => {};
  protected onTouched: () => void = () => {};

  writeValue(v: string | null): void {
    this.value.set(v ?? '');
  }
  registerOnChange(fn: (v: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(d: boolean): void {
    this.disabled.set(d);
  }

  protected onInput(v: string): void {
    this.value.set(v);
    this.onChange(v);
  }
}
