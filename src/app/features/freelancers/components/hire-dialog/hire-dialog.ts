import { Component, effect, inject, input, model, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField } from '../../../../shared/ui/form-field/form-field';
import { Modal } from '../../../../shared/ui/modal/modal';
import { HireRequest } from '../../freelancer.model';

@Component({
  selector: 'sg-hire-dialog',
  imports: [ReactiveFormsModule, FormField, Modal],
  templateUrl: './hire-dialog.html',
})
export class HireDialog {
  private readonly fb = inject(FormBuilder);

  readonly open = model(false);
  readonly freelancerName = input.required<string>();
  readonly busy = input(false);
  readonly submitted = output<HireRequest>();

  protected readonly form = this.fb.nonNullable.group({
    subject: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
    details: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]],
  });

  constructor() {
    // لما النافذة تتقفل نفضّي الفورم
    effect(() => {
      if (!this.open()) this.form.reset();
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { subject, details } = this.form.getRawValue();
    this.submitted.emit({ subject: subject.trim(), details: details.trim() });
  }
}
