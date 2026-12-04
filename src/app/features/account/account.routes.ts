import { Route, Routes } from '@angular/router';

const placeholder = (path: string, title: string): Route => ({
  path,
  data: { title },
  loadComponent: () =>
    import('./section-placeholder/section-placeholder').then((m) => m.SectionPlaceholder),
});

export const ACCOUNT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./account-shell/account-shell').then((m) => m.AccountShell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'profile' },
      {
        path: 'profile',
        loadComponent: () =>
          import('./account-profile/account-profile').then((m) => m.AccountProfilePage),
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./notifications/notifications').then((m) => m.NotificationsPage),
      },
      {
        path: 'my-requests',
        loadComponent: () => import('./my-requests/my-requests').then((m) => m.MyRequestsPage),
      },
      {
        path: 'offers',
        loadComponent: () => import('./my-offers/my-offers').then((m) => m.MyOffersPage),
      },
      {
        path: 'ads',
        loadComponent: () => import('./my-ads/my-ads').then((m) => m.MyAdsPage),
      },
      // لسه ما اتبنتش (هنبنيها في المراحل الجاية)

      placeholder('client-requests', 'طلبات العملاء'),

      placeholder('edit', 'تعديل حسابي'),
      placeholder('wallet', 'المحفظة الإلكترونية'),
      placeholder('settings', 'إعدادات الحساب'),
    ],
  },
];
