import { Routes } from '@angular/router';

export const ONBOARDING_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'individual' },
  {
    path: 'individual',
    data: { progress: 50 },
    loadComponent: () => import('./individual-info/individual-info').then((m) => m.IndividualInfo),
  },
  {
    path: 'profile',
    data: { progress: 67 },
    loadComponent: () => import('./profile-info/profile-info').then((m) => m.ProfileInfo),
  },
  {
    path: 'company',
    data: { progress: 83 },
    loadComponent: () => import('./company-info/company-info').then((m) => m.CompanyInfo),
  },
  {
    path: 'skills',
    data: { progress: 100, wide: true },
    loadComponent: () => import('./skills/skills').then((m) => m.Skills),
  },
];
