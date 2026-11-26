import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { COUNTRIES } from '../../../core/data/locations';
import { DigitsOnly } from '../../../shared/directives/digits-only';
import { FileUpload } from '../../../shared/ui/file-upload/file-upload';
import { FormField } from '../../../shared/ui/form-field/form-field';
import { Gender, OnboardingStore } from '../onboarding-store';

@Component({
  selector: 'sg-individual-info',
  imports: [ReactiveFormsModule, FormField, FileUpload, DigitsOnly],
  templateUrl: './individual-info.html',
})
export class IndividualInfo {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly store = inject(OnboardingStore);

  private readonly saved = this.store.individual();

  protected readonly countries = COUNTRIES;

  protected readonly form = this.fb.nonNullable.group({
    gender: [(this.saved?.gender ?? '') as Gender],
    // هوية سعودية: 10 أرقام تبدأ بـ 1 أو 2 (اختياري، بس لو اتكتب لازم يكون صحيح)
    nationalId: [this.saved?.nationalId ?? '', Validators.pattern(/^[12]\d{9}$/)],
    nationality: [this.saved?.nationality ?? this.store.defaultNationality(), Validators.required],
    files: [this.saved?.files ?? ([] as File[])],
  });

  protected next(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.store.individual.set(this.form.getRawValue());
    this.router.navigate(['/onboarding/profile']);
  }

  protected back(): void {
    this.router.navigate(['/']);
  }
}
