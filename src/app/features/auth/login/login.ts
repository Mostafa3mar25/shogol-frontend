import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthApiService } from '../../../core/auth/auth-api-service';
import { AuthService } from '../../../core/auth/auth-service';
import { FormField } from '../../../shared/ui/form-field/form-field';
import { PasswordInput } from '../../../shared/ui/password-input/password-input';

@Component({
  selector: 'sg-login',
  imports: [ReactiveFormsModule, RouterLink, FormField, PasswordInput],
  template: `
    <h1 class="h5 fw-bold text-center mb-4">تسجيل الدخول</h1>

    <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
      <sg-form-field
        label="اسم المستخدم أو البريد الإلكتروني"
        forId="identifier"
        [required]="true"
        [control]="form.controls.identifier"
        [messages]="{ required: 'اكتب اسم المستخدم أو البريد الإلكتروني' }"
      >
        <input
          id="identifier"
          dir="auto"
          class="form-control"
          formControlName="identifier"
          autocomplete="username"
        />
      </sg-form-field>

      <sg-form-field
        label="كلمة المرور"
        forId="password"
        [required]="true"
        [control]="form.controls.password"
        [messages]="{ required: 'اكتب كلمة المرور' }"
      >
        <sg-password-input formControlName="password" inputId="password" />
      </sg-form-field>

      <div class="mb-3 small">
        <a routerLink="/faq">نسيت كلمة المرور؟</a>
      </div>

      @if (serverError()) {
        <div class="alert alert-danger py-2" role="alert">{{ serverError() }}</div>
      }

      <button type="submit" class="btn btn-primary w-100 py-2" [disabled]="loading()">
        @if (loading()) {
          <span class="spinner-border spinner-border-sm me-2"></span>
        }
        دخول
      </button>
    </form>

    <hr class="my-4" />
    <p class="text-center small mb-0">
      ليس لديك حساب؟ <a routerLink="/auth/account-type">إنشاء حساب</a>
    </p>
  `,
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly api = inject(AuthApiService);
  private readonly auth = inject(AuthService);

  /** من ?returnUrl=/messages (بيتربط تلقائياً بـ withComponentInputBinding) */
  readonly returnUrl = input<string>();

  protected readonly loading = signal(false);
  protected readonly serverError = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    identifier: ['', Validators.required],
    password: ['', Validators.required],
  });

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.serverError.set(null);
    try {
      const { identifier, password } = this.form.getRawValue();
      this.auth.signIn(await this.api.login(identifier, password));

      // نقبل مسارات داخلية بس (حماية من open redirect)
      const url = this.returnUrl();
      this.router.navigateByUrl(url?.startsWith('/') && !url.startsWith('//') ? url : '/');
    } catch {
      this.serverError.set('بيانات الدخول غير صحيحة');
    } finally {
      this.loading.set(false);
    }
  }
}
