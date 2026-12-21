import { Routes } from '@angular/router';
import { authGuard, freelancerGuard } from './core/auth/auth-guard';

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
      {
        path: 'requests',
        loadChildren: () =>
          import('./features/requests/requests.routes').then((m) => m.REQUESTS_ROUTES),
      },
      {
        path: 'ads',
        loadChildren: () => import('./features/ads/ads.routes').then((m) => m.ADS_ROUTES),
      },
      {
        path: 'account',
        canActivate: [authGuard],
        loadChildren: () =>
          import('./features/account/account.routes').then((m) => m.ACCOUNT_ROUTES),
      },
      {
        path: 'messages',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/messages/messages-page/messages-page').then((m) => m.MessagesPage),
      },
      {
        path: 'orders/:id/deliver',
        canActivate: [freelancerGuard],
        data: { kind: 'order' }, // الصفحة بتقرأها كـ input اسمه kind
        loadComponent: () =>
          import('./features/requests/request-deliver/request-deliver').then(
            (m) => m.RequestDeliver,
          ),
      },
      {
        path: 'freelancers',
        loadChildren: () =>
          import('./features/freelancers/freelancers.routes').then((m) => m.FREELANCERS_ROUTES),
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
  {
    path: 'onboarding',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./core/layout/wizard-layout/wizard-layout').then((m) => m.WizardLayout),
    loadChildren: () =>
      import('./features/onboarding/onboarding.routes').then((m) => m.ONBOARDING_ROUTES),
  },
  { path: '**', redirectTo: '' },
];
