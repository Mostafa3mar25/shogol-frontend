import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthApiService } from '../../../core/auth/auth-api-service';
import { FormField } from '../../../shared/ui/form-field/form-field';
import { PhoneInput } from '../../../shared/ui/phone-input/phone-input';
import { RegistrationStore } from '../registration-store';

@Component({
  selector: 'sg-register',
  imports: [ReactiveFormsModule, RouterLink, FormField, PhoneInput],
  templateUrl: './register.html',
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly api = inject(AuthApiService);
  private readonly store = inject(RegistrationStore);

  protected readonly loading = signal(false);
  protected readonly serverError = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    // رقم جوال سعودي: 9 أرقام تبدأ بـ 5
    phone: [this.store.phone(), [Validators.required, Validators.pattern(/^5\d{8}$/)]],
    terms: [false, Validators.requiredTrue],
  });

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.serverError.set(null);
    try {
      const { phone } = this.form.getRawValue();
      await this.api.sendOtp(phone);
      if (phone !== this.store.phone()) this.store.phoneVerified.set(false);
      this.store.phone.set(phone);
      this.router.navigate(['/auth/otp']);
    } catch {
      this.serverError.set('تعذر إرسال الرمز، حاول مرة أخرى');
    } finally {
      this.loading.set(false);
    }
  }
}
