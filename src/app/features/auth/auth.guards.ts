import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { RegistrationStore } from './registration-store';

export const requireAccountType: CanActivateFn = () => {
  const s = inject(RegistrationStore);
  return s.role() && s.entity() ? true : inject(Router).createUrlTree(['/auth/account-type']);
};

export const requirePhone: CanActivateFn = () => {
  const s = inject(RegistrationStore);
  return s.phone() ? true : inject(Router).createUrlTree(['/auth/register']);
};

export const requireVerifiedPhone: CanActivateFn = () => {
  const s = inject(RegistrationStore);
  const router = inject(Router);
  if (!s.role() || !s.entity()) return router.createUrlTree(['/auth/account-type']);
  return s.phoneVerified() ? true : router.createUrlTree(['/auth/register']);
};

export const requireCredentials: CanActivateFn = () => {
  const s = inject(RegistrationStore);
  return s.credentials() ? true : inject(Router).createUrlTree(['/signup/credentials']);
};
