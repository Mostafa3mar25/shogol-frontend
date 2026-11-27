import { Component, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DigitsOnly } from '../../../../shared/directives/digits-only';
import { FormField } from '../../../../shared/ui/form-field/form-field';
import { OfferInput } from '../../request.model';

@Component({
  selector: 'sg-offer-form',
  imports: [ReactiveFormsModule, FormField, DigitsOnly],
  templateUrl: './offer-form.html',
})
export class OfferForm {
  private readonly fb = inject(FormBuilder);

  readonly busy = input(false);
  readonly submitted = output<OfferInput>();

  protected readonly form = this.fb.nonNullable.group({
    price: ['', [Validators.required, Validators.pattern(/^[1-9]\d*$/)]],
    days: ['', [Validators.required, Validators.pattern(/^[1-9]\d*$/)]],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]],
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { price, days, message } = this.form.getRawValue();
    this.submitted.emit({
      price: Number(price),
      durationDays: Number(days),
      message: message.trim(),
    });
    this.form.reset(); // يرجّع الحقول فاضية ومن غير أخطاء حمراء
  }
}
