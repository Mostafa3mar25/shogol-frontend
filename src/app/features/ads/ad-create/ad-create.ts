import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth-service';
import { COMMISSION_RATE } from '../../../core/config/commission';
import { AdsService } from '../../../core/services/ads-service';
import { DigitsOnly } from '../../../shared/directives/digits-only';
import { CommissionDialog } from '../../../shared/ui/commission-dialog/commission-dialog';
import { FileUpload } from '../../../shared/ui/file-upload/file-upload';
import { FormField } from '../../../shared/ui/form-field/form-field';
import { FormPage } from '../../../shared/ui/form-page/form-page';

@Component({
  selector: 'sg-ad-create',
  imports: [ReactiveFormsModule, FormPage, FormField, FileUpload, DigitsOnly, CommissionDialog],
  templateUrl: './ad-create.html',
})
export class AdCreate {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly service = inject(AdsService);
  private readonly auth = inject(AuthService);

  protected readonly rate = COMMISSION_RATE;
  protected readonly commissionOpen = signal(false);
  protected readonly publishing = signal(false);
  protected readonly serverError = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    title: [
      '',
      [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.minLength(5),
        Validators.maxLength(100),
      ],
    ],
    details: [
      '',
      [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.minLength(10),
        Validators.maxLength(2000),
      ],
    ],
    price: ['', Validators.pattern(/^[1-9]\d{0,6}$/)], // اختياري، وبس لو اتكتب لازم يكون رقم صحيح
    images: [[] as File[]],
  });

  /** الخطوة 1: تحقق من الفورم، وبعدين اطلب الموافقة على العمولة */
  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.commissionOpen.set(true);
  }

  /** الخطوة 2: بعد الموافقة (حدث accepted) نبعت الإعلان فعلاً */
  protected async publish(): Promise<void> {
    const user = this.auth.user();
    if (!user || this.publishing()) return;

    this.publishing.set(true);
    this.serverError.set(null);
    try {
      const { title, details, price, images } = this.form.getRawValue();
      await this.service.create(
        {
          title: title.trim(),
          details: details.trim(),
          price: price ? Number(price) : null,
          images,
        },
        user,
      );
      await this.router.navigate(['/ads']); // الإعلان الجديد بيظهر أول القائمة
    } catch {
      this.serverError.set('تعذر نشر الإعلان، حاول مرة أخرى');
    } finally {
      this.publishing.set(false);
    }
  }
}
