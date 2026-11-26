import { Directive, ElementRef, inject, input, numberAttribute } from '@angular/core';
import { NgControl } from '@angular/forms';
import { toLatinDigits } from '../utils/digits';

/** استخدامه: <input sgDigitsOnly="10" formControlName="..."> (الرقم = أقصى عدد خانات، اختياري) */
@Directive({
  selector: 'input[sgDigitsOnly]',
  host: { '(input)': 'clean()', inputmode: 'numeric' },
})
export class DigitsOnly {
  private readonly el = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private readonly control = inject(NgControl, { self: true, optional: true });

  readonly max = input(0, {
    alias: 'sgDigitsOnly',
    transform: (v: unknown) => numberAttribute(v, 0),
  });

  clean(): void {
    let v = toLatinDigits(this.el.value).replace(/\D/g, '');
    if (this.max() > 0) v = v.slice(0, this.max());
    if (v === this.el.value) return;
    this.el.value = v;
    this.control?.control?.setValue(v, { emitModelToViewChange: false });
  }
}
