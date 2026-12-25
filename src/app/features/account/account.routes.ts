import { Route, Routes } from '@angular/router';
import { unsavedChangesGuard } from '../../shared/utils/unsaved-changes.guard';

const placeholder = (path: string, title: string): Route => ({
  path,
  title,
  data: { title },
  loadComponent: () =>
    import('./section-placeholder/section-placeholder').then((m) => m.SectionPlaceholder),
});

export const ACCOUNT_ROUTES: Routes = [
  {
    path: '',
    title: 'حسابي', // احتياطي لأي صفحة جواه ما عندهاش title
    loadComponent: () => import('./account-shell/account-shell').then((m) => m.AccountShell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'profile' },
      {
        path: 'profile',
        title: 'الحساب الشخصي',
        loadComponent: () =>
          import('./account-profile/account-profile').then((m) => m.AccountProfilePage),
      },
      {
        path: 'notifications',
        title: 'الإشعارات',
        loadComponent: () =>
          import('./notifications/notifications').then((m) => m.NotificationsPage),
      },
      {
        path: 'my-requests',
        title: 'طلباتي',
        loadComponent: () => import('./my-requests/my-requests').then((m) => m.MyRequestsPage),
      },
      {
        path: 'offers',
        title: 'العروض',
        loadComponent: () => import('./my-offers/my-offers').then((m) => m.MyOffersPage),
      },
      {
        path: 'ads',
        title: 'إعلاناتي',
        loadComponent: () => import('./my-ads/my-ads').then((m) => m.MyAdsPage),
      },
      {
        path: 'edit',
        title: 'تعديل حسابي',
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () => import('./account-edit/account-edit').then((m) => m.AccountEditPage),
      },
      // لسه ما اتبنتش
      placeholder('client-requests', 'طلبات العملاء'),
      placeholder('wallet', 'المحفظة الإلكترونية'),
      placeholder('settings', 'إعدادات الحساب'),
    ],
  },
];
