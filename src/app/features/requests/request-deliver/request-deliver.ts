import { Component, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AdsService } from '../../../core/services/ads-service';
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
  private readonly requests = inject(RequestsService);
  private readonly ads = inject(AdsService);

  /** من الـ URL: رقم الطلب أو رقم الطلب الجاي من إعلان */
  readonly id = input.required<string>();
  /** من data في الـ Route: 'request' (طلب عادي) أو 'order' (طلب جاي من إعلان) */
  readonly kind = input<'request' | 'order'>('request');

  protected readonly back = computed(() =>
    this.kind() === 'order'
      ? { link: ['/account/ads'], label: 'العودة لإعلاناتي' }
      : { link: ['/account/offers'], label: 'العودة لعروضي' },
  );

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
      const id = Number(this.id());
      const payload = { details: details.trim(), files };

      await (this.kind() === 'order'
        ? this.ads.deliverOrder(id, payload)
        : this.requests.deliver(id, payload));
      this.sent.set(true);
    } catch {
      this.serverError.set('تعذر تسليم الطلب، تأكد من الرابط وحاول مرة أخرى');
    } finally {
      this.submitting.set(false);
    }
  }
}
