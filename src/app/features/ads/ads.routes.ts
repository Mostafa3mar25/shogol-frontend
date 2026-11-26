import { Routes } from '@angular/router';

export const ADS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./ads-list/ads-list').then((m) => m.AdsList),
  },
  // لاحقاً: { path: ':id', ... } لصفحة تفاصيل الإعلان
];
