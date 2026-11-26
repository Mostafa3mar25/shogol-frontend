import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthApiService } from '../../../core/auth/auth-api-service';
import { AuthService } from '../../../core/auth/auth-service';
import { COUNTRIES } from '../../../core/data/locations';
import { FormField } from '../../../shared/ui/form-field/form-field';
import { RegistrationStore } from '../../auth/registration-store';
import { OnboardingStore } from '../../onboarding/onboarding-store';

@Component({
  selector: 'sg-location-info',
  imports: [ReactiveFormsModule, FormField],
  templateUrl: './location-info.html',
})
export class LocationInfo {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly api = inject(AuthApiService);
  private readonly auth = inject(AuthService);
  private readonly store = inject(RegistrationStore);
  private readonly onboarding = inject(OnboardingStore);

  private readonly saved = this.store.location();

  protected readonly countries = COUNTRIES;
  protected readonly loading = signal(false);
  protected readonly serverError = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    nationality: [this.saved?.nationality ?? 'sa', Validators.required],
    country: [this.saved?.country ?? '', Validators.required],
    city: [this.saved?.city ?? '', Validators.required],
  });

  private readonly countryCode = toSignal(this.form.controls.country.valueChanges, {
    initialValue: this.form.controls.country.value,
  });

  protected readonly cities = computed(
    () => COUNTRIES.find((c) => c.code === this.countryCode())?.cities ?? [],
  );

  constructor() {
    const { country, city } = this.form.controls;
    if (!country.value) city.disable();

    // تغيير الدولة يفضّي المدينة ويفعّلها
    country.valueChanges.pipe(takeUntilDestroyed()).subscribe((code) => {
      city.reset('');
      if (code) city.enable();
      else city.disable();
    });
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const creds = this.store.credentials();
    const role = this.store.role();
    const entity = this.store.entity();
    if (!creds || !role || !entity) {
      this.router.navigate(['/auth/account-type']);
      return;
    }

    const location = this.form.getRawValue();
    this.store.location.set(location);
    this.loading.set(true);
    this.serverError.set(null);

    try {
      const user = await this.api.register({
        role,
        entity,
        phone: this.store.phone(),
        ...creds,
        ...location,
      });
      this.auth.signIn(user);
      this.onboarding.seedNationality(location.nationality);
      this.store.reset();
      this.router.navigate([user.role === 'freelancer' ? '/onboarding' : '/']);
    } catch {
      this.serverError.set('تعذر إنشاء الحساب، حاول مرة أخرى');
    } finally {
      this.loading.set(false);
    }
  }

  protected back(): void {
    this.router.navigate(['/signup/credentials']);
  }
}
