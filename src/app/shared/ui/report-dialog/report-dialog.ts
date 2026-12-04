import { Component, effect, inject, input, model, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ReportInput } from '../../../core/models/ad.model';
import { FormField } from '../form-field/form-field';
import { Modal } from '../modal/modal';

const AD_REASONS = [
  'محتوى مخالف أو غير لائق',
  'إعلان مضلل أو احتيالي',
  'إعلان مكرر',
  'سعر أو بيانات غير صحيحة',
  'سبب آخر',
];

@Component({
  selector: 'sg-report-dialog',
  imports: [ReactiveFormsModule, FormField, Modal],
  templateUrl: './report-dialog.html',
})
export class ReportDialog {
  private readonly fb = inject(FormBuilder);

  readonly open = model(false);
  readonly busy = input(false);
  readonly title = input('إرسال بلاغ عن الإعلان');
  readonly reasons = input<string[]>(AD_REASONS);
  readonly submitted = output<ReportInput>();

  protected readonly form = this.fb.nonNullable.group({
    reason: ['', Validators.required],
    details: ['', Validators.maxLength(500)],
  });

  constructor() {
    effect(() => {
      if (!this.open()) this.form.reset(); // الإغلاق = إلغاء، فنفضّي الفورم
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { reason, details } = this.form.getRawValue();
    this.submitted.emit({ reason, details: details.trim() });
  }
}
