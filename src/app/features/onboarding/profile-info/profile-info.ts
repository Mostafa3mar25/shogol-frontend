import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth-service';
import { AvatarUpload } from '../../../shared/ui/avatar-upload/avatar-upload';
import { FormField } from '../../../shared/ui/form-field/form-field';
import { OnboardingStore } from '../onboarding-store';

const BIO_MAX = 500;

@Component({
  selector: 'sg-profile-info',
  imports: [ReactiveFormsModule, FormField, AvatarUpload],
  templateUrl: './profile-info.html',
})
export class ProfileInfo {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly store = inject(OnboardingStore);
  private readonly auth = inject(AuthService);

  private readonly saved = this.store.profile();

  protected readonly bioMax = BIO_MAX;

  protected readonly form = this.fb.nonNullable.group({
    avatar: [this.saved?.avatar ?? (null as File | null)],
    displayName: [
      this.saved?.displayName ?? this.auth.user()?.name ?? '',
      [Validators.required, Validators.minLength(3)],
    ],
    headline: [this.saved?.headline ?? '', Validators.maxLength(60)],
    bio: [this.saved?.bio ?? '', Validators.maxLength(BIO_MAX)],
  });

  private readonly bio = toSignal(this.form.controls.bio.valueChanges, {
    initialValue: this.form.controls.bio.value,
  });
  protected readonly bioLength = computed(() => this.bio().length);

  protected next(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.store.profile.set(this.form.getRawValue());
    this.router.navigate(['/onboarding/company']);
  }

  protected back(): void {
    this.router.navigate(['/onboarding/individual']);
  }
}
