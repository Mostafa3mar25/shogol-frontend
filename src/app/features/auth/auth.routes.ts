import { Routes } from '@angular/router';
import { requireAccountType, requirePhone } from './auth.guards';

export const AUTH_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    loadComponent: () => import('./login/login').then((m) => m.Login),
  },
  {
    path: 'account-type',
    loadComponent: () => import('./account-type/account-type').then((m) => m.AccountType),
  },
  {
    path: 'register',
    canActivate: [requireAccountType],
    loadComponent: () => import('./register/register').then((m) => m.Register),
  },
  {
    path: 'otp',
    canActivate: [requireAccountType, requirePhone],
    loadComponent: () => import('./otp/otp').then((m) => m.Otp),
  },
];
