import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FileUpload } from '../../../shared/ui/file-upload/file-upload';
import { FormField } from '../../../shared/ui/form-field/form-field';
import { FormPage } from '../../../shared/ui/form-page/form-page';
import { RequestsService } from '../requests-service';

@Component({
  selector: 'sg-request-deliver',
  imports: [ReactiveFormsModule, RouterLink, FormPage, FormField, FileUpload],
  templateUrl: './request-deliver.html',
})
export class RequestDeliver {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(RequestsService);

  /** من الـ URL: /requests/:id/deliver */
  readonly id = input.required<string>();

  protected readonly submitting = signal(false);
  protected readonly sent = signal(false);
  protected readonly serverError = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    details: [
      '',
      [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.minLength(10),
        Validators.maxLength(2000),
      ],
    ],
    files: [[] as File[]],
  });

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.submitting()) return;

    this.submitting.set(true);
    this.serverError.set(null);
    try {
      const { details, files } = this.form.getRawValue();
      await this.service.deliver(Number(this.id()), { details: details.trim(), files });
      this.sent.set(true);
    } catch {
      this.serverError.set('تعذر تسليم الطلب، تأكد من الرابط وحاول مرة أخرى');
    } finally {
      this.submitting.set(false);
    }
  }
}
