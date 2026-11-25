import { Component, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { toLatinDigits } from '../../utils/digits';
import { Flag } from '../flag/flag';

@Component({
  selector: 'sg-phone-input',
  imports: [Flag],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PhoneInput), multi: true },
  ],
  template: `
    <div class="sg-phone" dir="ltr">
      <sg-flag [code]="flag()" />
      <span class="sg-code">+{{ dialCode() }}</span>
      <input
        #el
        type="tel"
        inputmode="numeric"
        autocomplete="tel-national"
        [attr.id]="inputId()"
        [placeholder]="placeholder()"
        [value]="value()"
        [disabled]="disabled()"
        (input)="onInput(el)"
        (blur)="onTouched()"
      />
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .sg-phone {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: var(--sg-bg);
      border: 1px solid var(--sg-border);
      border-radius: 0.6rem;
      padding: 0.15rem 0.9rem;
    }
    .sg-phone:focus-within {
      border-color: var(--sg-teal);
      box-shadow: 0 0 0 0.2rem rgba(30, 170, 173, 0.15);
    }
    .sg-code {
      font-weight: 600;
      color: #555;
    }
    input {
      flex: 1;
      min-width: 0;
      border: 0;
      outline: 0;
      background: transparent;
      padding: 0.5rem 0;
    }
    :host(.ng-invalid.ng-touched) .sg-phone {
      border-color: var(--bs-danger, #dc3545);
    }
  `,
})
export class PhoneInput implements ControlValueAccessor {
  readonly dialCode = input('966');
  readonly flag = input('sa');
  readonly maxDigits = input(9);
  readonly placeholder = input('000000000');
  readonly inputId = input<string>();

  protected readonly value = signal('');
  protected readonly disabled = signal(false);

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

  protected onInput(el: HTMLInputElement): void {
    const digits = toLatinDigits(el.value)
      .replace(/\D/g, '')
      .replace(/^0+/, '')
      .slice(0, this.maxDigits());
    el.value = digits;
    this.value.set(digits);
    this.onChange(digits);
  }
}
