import { Routes } from '@angular/router';
import { authGuard } from '../../core/auth/auth-guard';

export const REQUESTS_ROUTES: Routes = [
  {
    path: '',
    title: 'الطلبات',
    loadComponent: () => import('./requests-list/requests-list').then((m) => m.RequestsList),
  },
  // 'new' لازم تيجي قبل ':id' وإلا الراوتر هيعتبر "new" رقم طلب
  {
    path: 'new',
    title: 'طلب عرض سعر',
    canActivate: [authGuard],
    loadComponent: () => import('./request-create/request-create').then((m) => m.RequestCreate),
  },
  {
    path: ':id',
    title: 'تفاصيل الطلب', // بيتبدل بعنوان الطلب الحقيقي بعد التحميل
    loadComponent: () =>
      import('./request-details/request-details').then((m) => m.RequestDetailsPage),
  },
  {
    path: ':id/deliver',
    title: 'تسليم الطلب',
    canActivate: [authGuard],
    loadComponent: () => import('./request-deliver/request-deliver').then((m) => m.RequestDeliver),
  },
];
