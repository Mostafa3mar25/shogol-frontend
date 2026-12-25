import { Routes } from '@angular/router';

export const FREELANCERS_ROUTES: Routes = [
  {
    path: '',
    title: 'المشتغلين',
    loadComponent: () =>
      import('./freelancers-list/freelancers-list').then((m) => m.FreelancersList),
  },
  {
    path: ':id',
    title: 'الملف الشخصي', // بيتبدل باسم المشتغل بعد التحميل
    loadComponent: () =>
      import('./freelancer-profile/freelancer-profile').then((m) => m.FreelancerProfilePage),
  },
];
