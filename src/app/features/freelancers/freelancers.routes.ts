import { Routes } from '@angular/router';

export const FREELANCERS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./freelancers-list/freelancers-list').then((m) => m.FreelancersList),
  },
  // لاحقاً: { path: ':id', ... } لبروفايل المشتغل
];
