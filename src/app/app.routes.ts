import { Routes } from '@angular/router';
import { authGuard, freelancerGuard } from './core/auth/auth-guard';
import { STATIC_ROUTES } from './features/static/static.routes';

export const routes: Routes = [
  // صفحات من غير Navbar: لازم تيجي قبل MainLayout لأن MainLayout بتطابق أي رابط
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

  // باقي الموقع (آخر واحدة، وآخر ولد فيها هو الـ 404)
  {
    path: '',
    loadComponent: () => import('./core/layout/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./features/home/home').then((m) => m.Home),
        title: 'الرئيسية',
      },
      {
        path: 'requests',
        loadChildren: () =>
          import('./features/requests/requests.routes').then((m) => m.REQUESTS_ROUTES),
        title: 'الطلبات',
      },
      {
        path: 'ads',
        loadChildren: () => import('./features/ads/ads.routes').then((m) => m.ADS_ROUTES),
        title: 'الإعلانات',
      },
      {
        path: 'freelancers',
        loadChildren: () =>
          import('./features/freelancers/freelancers.routes').then((m) => m.FREELANCERS_ROUTES),
        title: 'المشتغلين',
      },
      {
        path: 'account',
        canActivate: [authGuard],
        loadChildren: () =>
          import('./features/account/account.routes').then((m) => m.ACCOUNT_ROUTES),
        title: 'حسابي',
      },
      {
        path: 'messages',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/messages/messages-page/messages-page').then((m) => m.MessagesPage),
        title: 'الرسائل',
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

      ...STATIC_ROUTES,

      // آخر واحدة: أي رابط ما اتطابقش مع اللي فوق
      {
        path: '**',
        title: 'الصفحة غير موجودة',
        loadComponent: () =>
          import('./features/static/not-found/not-found').then((m) => m.NotFoundPage),
      },
    ],
  },
];
