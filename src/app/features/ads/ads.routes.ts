import { Routes } from '@angular/router';
import { freelancerGuard } from '../../core/auth/auth-guard';

export const ADS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./ads-list/ads-list').then((m) => m.AdsList),
  },
  {
    path: 'new',
    canActivate: [freelancerGuard],
    loadComponent: () => import('./ad-create/ad-create').then((m) => m.AdCreate),
  },
  // لاحقاً: { path: ':id', ... } لتفاصيل الإعلان (وبرضه بعد 'new')
];
