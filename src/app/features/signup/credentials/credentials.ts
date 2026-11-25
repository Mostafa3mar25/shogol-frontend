import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { RegistrationStore } from '../../auth/registration-store';
import { FormField } from '../../../shared/ui/form-field/form-field';
import { PasswordInput } from '../../../shared/ui/password-input/password-input';

@Component({
  selector: 'sg-credentials',
  imports: [ReactiveFormsModule, FormField, PasswordInput],
  templateUrl: './credentials.html',
})
export class Credentials {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly store = inject(RegistrationStore);

  private readonly saved = this.store.credentials();

  protected readonly form = this.fb.nonNullable.group({
    // لو الـ Backend بيسمح باسم مستخدم عربي عدّل الـ pattern
    username: [
      this.saved?.username ?? '',
      [Validators.required, Validators.pattern(/^[A-Za-z0-9_.]{3,20}$/)],
    ],
    fullName: [this.saved?.fullName ?? '', [Validators.required, Validators.minLength(3)]],
    email: [this.saved?.email ?? '', [Validators.required, Validators.email]],
    password: [this.saved?.password ?? '', [Validators.required, Validators.minLength(8)]],
  });

  protected next(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.store.credentials.set(this.form.getRawValue());
    this.router.navigate(['/signup/location']);
  }

  protected back(): void {
    this.router.navigate(['/auth/register']);
  }
}
