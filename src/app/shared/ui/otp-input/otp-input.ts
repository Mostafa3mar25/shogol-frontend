import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  forwardRef,
  input,
  output,
  signal,
  viewChildren,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { toLatinDigits } from '../../utils/digits';

@Component({
  selector: 'sg-otp-input',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => OtpInput), multi: true }],
  template: `
    <div
      #group
      class="sg-otp"
      dir="ltr"
      role="group"
      aria-label="رمز التحقق"
      (focusout)="onFocusOut($event, group)"
    >
      @for (i of slots(); track i) {
        <input
          #box
          class="sg-otp-box"
          type="text"
          inputmode="numeric"
          placeholder="–"
          [attr.autocomplete]="i === 0 ? 'one-time-code' : 'off'"
          [attr.aria-label]="'الرقم ' + (i + 1)"
          [value]="digits()[i] ?? ''"
          [disabled]="disabled()"
          (input)="onInput(i, box)"
          (keydown)="onKeydown(i, $event)"
          (paste)="onPaste(i, $event)"
          (focus)="box.select()"
        />
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .sg-otp {
      display: flex;
      justify-content: center;
      gap: 0.75rem;
    }
    .sg-otp-box {
      width: clamp(48px, 14vw, 64px);
      height: clamp(48px, 14vw, 64px);
      text-align: center;
      font-size: 1.5rem;
      font-weight: 700;
      background: var(--sg-bg);
      border: 1px solid var(--sg-border);
      border-radius: 0.75rem;
      outline: 0;
    }
    .sg-otp-box:focus {
      border-color: var(--sg-teal);
      box-shadow: 0 0 0 0.2rem rgba(30, 170, 173, 0.15);
    }
    .sg-otp-box::placeholder {
      color: #c5ccd3;
    }
    :host(.ng-invalid.ng-touched) .sg-otp-box {
      border-color: var(--bs-danger, #dc3545);
    }
  `,
})
export class OtpInput implements ControlValueAccessor {
  readonly length = input(4);
  readonly autofocus = input(true);
  /** يتطلق لما كل الخانات تتملي */
  readonly completed = output<string>();

  protected readonly digits = signal<string[]>([]);
  protected readonly disabled = signal(false);
  protected readonly slots = computed(() => Array.from({ length: this.length() }, (_, i) => i));
  private readonly boxes = viewChildren<ElementRef<HTMLInputElement>>('box');

  private onChange: (v: string) => void = () => {};
  protected onTouched: () => void = () => {};

  constructor() {
    afterNextRender(() => {
      if (this.autofocus()) this.focus(0);
    });
  }

  writeValue(v: string | null): void {
    this.digits.set((v ?? '').split('').slice(0, this.length()));
    this.sync();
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

  focus(i = 0): void {
    const el = this.boxes()[i]?.nativeElement;
    el?.focus();
    el?.select();
  }

  protected onInput(i: number, el: HTMLInputElement): void {
    const raw = toLatinDigits(el.value).replace(/\D/g, '');
    if (!raw) {
      this.setAt(i, '');
      return;
    }
    this.fill(i, raw);
  }

  protected onKeydown(i: number, e: KeyboardEvent): void {
    const current = this.digits()[i] ?? '';
    if (e.key === 'Backspace' && !current && i > 0) {
      e.preventDefault();
      this.setAt(i - 1, '');
      this.focus(i - 1);
    } else if (e.key === 'ArrowLeft' && i > 0) {
      e.preventDefault();
      this.focus(i - 1);
    } else if (e.key === 'ArrowRight' && i < this.length() - 1) {
      e.preventDefault();
      this.focus(i + 1);
    }
  }

  protected onPaste(i: number, e: ClipboardEvent): void {
    e.preventDefault();
    const raw = toLatinDigits(e.clipboardData?.getData('text') ?? '').replace(/\D/g, '');
    if (raw) this.fill(raw.length >= this.length() ? 0 : i, raw);
  }

  // نعتبره "لمس" بس لما الفوكس يخرج من المجموعة كلها
  protected onFocusOut(e: FocusEvent, host: HTMLElement): void {
    if (!host.contains(e.relatedTarget as Node | null)) this.onTouched();
  }

  private padded(): string[] {
    const next = [...this.digits()];
    while (next.length < this.length()) next.push('');
    return next;
  }

  private setAt(i: number, ch: string): void {
    const next = this.padded();
    next[i] = ch;
    this.commit(next);
  }

  private fill(start: number, chars: string): void {
    const next = this.padded();
    let idx = start;
    for (const ch of chars) {
      if (idx >= this.length()) break;
      next[idx++] = ch;
    }
    this.commit(next);
    this.focus(Math.min(idx, this.length() - 1));
  }

  private commit(next: string[]): void {
    this.digits.set(next);
    this.sync();
    const code = next.join('');
    this.onChange(code);
    if (code.length === this.length()) this.completed.emit(code);
  }

  private sync(): void {
    this.boxes().forEach((b, k) => (b.nativeElement.value = this.digits()[k] ?? ''));
  }
}
