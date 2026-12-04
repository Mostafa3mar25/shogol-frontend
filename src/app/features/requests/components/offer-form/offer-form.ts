import { Component, OnInit, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DigitsOnly } from '../../../../shared/directives/digits-only';
import { FormField } from '../../../../shared/ui/form-field/form-field';
import { OfferInput } from '../../request.model';

@Component({
  selector: 'sg-offer-form',
  imports: [ReactiveFormsModule, FormField, DigitsOnly],
  templateUrl: './offer-form.html',
})
export class OfferForm implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly busy = input(false);
  /** قيم ابتدائية (للتعديل) */
  readonly initial = input<OfferInput | null>(null);
  readonly heading = input('أضف عرضك الآن');
  readonly submitLabel = input('إرسال العرض');
  /** من غير إطار الكارت (لما يتحط جوه نافذة) */
  readonly bare = input(false);
  readonly submitted = output<OfferInput>();

  protected readonly form = this.fb.nonNullable.group({
    price: ['', [Validators.required, Validators.pattern(/^[1-9]\d*$/)]],
    days: ['', [Validators.required, Validators.pattern(/^[1-9]\d*$/)]],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]],
  });

  // الـ inputs مش بتتملي في الـ constructor، بتجهز قبل ngOnInit
  ngOnInit(): void {
    const v = this.initial();
    if (v) {
      this.form.setValue({ price: String(v.price), days: String(v.durationDays), message: v.message });
    }
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { price, days, message } = this.form.getRawValue();
    this.submitted.emit({ price: Number(price), durationDays: Number(days), message: message.trim() });
    this.form.reset();
  }
}