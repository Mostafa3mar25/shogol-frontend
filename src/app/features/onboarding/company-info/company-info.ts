import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { COUNTRIES } from '../../../core/data/locations';
import { DigitsOnly } from '../../../shared/directives/digits-only';
import { FileUpload } from '../../../shared/ui/file-upload/file-upload';
import { FormField } from '../../../shared/ui/form-field/form-field';
import { OnboardingStore } from '../onboarding-store';

@Component({
  selector: 'sg-company-info',
  imports: [ReactiveFormsModule, FormField, FileUpload, DigitsOnly],
  templateUrl: './company-info.html',
})
export class CompanyInfo {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly store = inject(OnboardingStore);

  private readonly saved = this.store.company();

  protected readonly countries = COUNTRIES;

  protected readonly form = this.fb.nonNullable.group({
    crn: [this.saved?.crn ?? '', Validators.pattern(/^\d{10}$/)],
    nationality: [this.saved?.nationality ?? ''],
    files: [this.saved?.files ?? ([] as File[])],
  });

  private readonly value = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });

  protected readonly hasData = computed(() => {
    const v = this.value();
    return !!v.crn || !!v.nationality || (v.files?.length ?? 0) > 0;
  });

  protected next(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.store.company.set(this.hasData() ? this.form.getRawValue() : null);
    this.router.navigate(['/onboarding/skills']);
  }

  protected back(): void {
    this.router.navigate(['/onboarding/profile']);
  }
}
