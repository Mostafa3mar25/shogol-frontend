import { Routes } from '@angular/router';
import { authGuard } from '../../core/auth/auth-guard';

export const REQUESTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./requests-list/requests-list').then((m) => m.RequestsList),
  },
  // 'new' لازم تيجي قبل ':id' وإلا الراوتر هيعتبر "new" رقم طلب
  {
    path: 'new',
    canActivate: [authGuard],
    loadComponent: () => import('./request-create/request-create').then((m) => m.RequestCreate),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./request-details/request-details').then((m) => m.RequestDetailsPage),
  },
  {
    path: ':id/deliver',
    canActivate: [authGuard],
    loadComponent: () => import('./request-deliver/request-deliver').then((m) => m.RequestDeliver),
  },
];
