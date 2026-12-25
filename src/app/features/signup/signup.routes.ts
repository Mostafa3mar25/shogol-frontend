import { Routes } from '@angular/router';
import { requireCredentials, requireVerifiedPhone } from '../auth/auth.guards';

export const SIGNUP_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'credentials' },
  {
    path: 'credentials',
    canActivate: [requireVerifiedPhone],
    data: { progress: 17 },
    loadComponent: () => import('./credentials/credentials').then((m) => m.Credentials),
    title: 'بيانات الحساب',
  },
  {
    path: 'location',
    canActivate: [requireCredentials],
    data: { progress: 33 },
    loadComponent: () => import('./location-info/location-info').then((m) => m.LocationInfo),
    title: 'معلومات الموقع',
  },
];
