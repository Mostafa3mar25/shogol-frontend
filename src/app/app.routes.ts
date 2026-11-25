import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./core/layout/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./features/home/home').then((m) => m.Home),
      },
    ],
  },
  {
    path: 'auth',
    loadComponent: () => import('./core/layout/auth-layout/auth-layout').then((m) => m.AuthLayout),
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: 'signup',
    loadComponent: () =>
      import('./core/layout/wizard-layout/wizard-layout').then((m) => m.WizardLayout),
    loadChildren: () => import('./features/signup/signup.routes').then((m) => m.SIGNUP_ROUTES),
  },
  { path: '**', redirectTo: '' },
];
