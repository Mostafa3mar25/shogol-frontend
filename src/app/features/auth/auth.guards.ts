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
