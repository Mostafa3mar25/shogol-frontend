import { Component, DestroyRef, inject, signal, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthApiService } from '../../../core/auth/auth-api-service';
import { OtpInput } from '../../../shared/ui/otp-input/otp-input';
import { RegistrationStore } from '../registration-store';

const RESEND_SECONDS = 60;

@Component({
  selector: 'sg-otp',
  imports: [ReactiveFormsModule, RouterLink, OtpInput],
  templateUrl: './otp.html',
})
export class Otp {
  private readonly router = inject(Router);
  private readonly api = inject(AuthApiService);
  protected readonly store = inject(RegistrationStore);

  private readonly otpRef = viewChild(OtpInput);

  protected readonly code = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(/^\d{4}$/)],
  });

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly secondsLeft = signal(RESEND_SECONDS);

  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    this.startTimer();
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  private startTimer(): void {
    clearInterval(this.timer);
    this.secondsLeft.set(RESEND_SECONDS);
    this.timer = setInterval(() => {
      this.secondsLeft.update((s) => s - 1);
      if (this.secondsLeft() <= 0) clearInterval(this.timer);
    }, 1000);
  }

  protected async resend(): Promise<void> {
    if (this.secondsLeft() > 0) return;
    await this.api.sendOtp(this.store.phone());
    this.code.reset();
    this.error.set(null);
    this.startTimer();
    this.otpRef()?.focus(0);
  }

  protected async verify(): Promise<void> {
    if (this.loading()) return;
    this.error.set(null);

    if (this.code.invalid) {
      this.code.markAsTouched();
      this.error.set('اكتب الرمز المكوّن من 4 أرقام');
      return;
    }

    this.loading.set(true);
    try {
      const ok = await this.api.verifyOtp(this.store.phone(), this.code.value);
      if (!ok) {
        this.error.set('الرمز غير صحيح، حاول مرة أخرى');
        this.code.reset();
        this.otpRef()?.focus(0);
        return;
      }
      this.store.phoneVerified.set(true);
      this.router.navigate(['/auth/credentials']); // هنبنيها في الجزء ب
    } catch {
      this.error.set('حصلت مشكلة، حاول مرة أخرى');
    } finally {
      this.loading.set(false);
    }
  }
}
