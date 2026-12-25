import { Routes } from '@angular/router';
import { freelancerGuard } from '../../core/auth/auth-guard';

export const ADS_ROUTES: Routes = [
  {
    path: '',
    title: 'الإعلانات',
    loadComponent: () => import('./ads-list/ads-list').then((m) => m.AdsList),
  },
  {
    path: 'new',
    title: 'أضف إعلان',
    canActivate: [freelancerGuard],
    loadComponent: () => import('./ad-create/ad-create').then((m) => m.AdCreate),
  },
  {
    path: ':id',
    title: 'تفاصيل الإعلان', // بيتبدل بعنوان الإعلان الحقيقي بعد التحميل
    loadComponent: () => import('./ad-details/ad-details').then((m) => m.AdDetailsPage),
  },
];
