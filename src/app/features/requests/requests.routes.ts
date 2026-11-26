import { Routes } from '@angular/router';

export const REQUESTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./requests-list/requests-list').then((m) => m.RequestsList),
  },
  // لاحقاً: { path: ':id', ... } لصفحة تفاصيل الطلب
];
