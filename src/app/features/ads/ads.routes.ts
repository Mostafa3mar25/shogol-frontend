import { Routes } from '@angular/router';
import { freelancerGuard } from '../../core/auth/auth-guard';
import { unsavedChangesGuard } from '../../shared/utils/unsaved-changes.guard';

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
    title: 'تفاصيل الإعلان',
    loadComponent: () => import('./ad-details/ad-details').then((m) => m.AdDetailsPage),
  },
  {
    path: ':id/edit',
    title: 'تعديل الإعلان',
    canActivate: [freelancerGuard],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () => import('./ad-edit/ad-edit').then((m) => m.AdEdit),
  },
];
