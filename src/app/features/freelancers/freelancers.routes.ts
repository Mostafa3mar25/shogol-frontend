import { Routes } from '@angular/router';

export const FREELANCERS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./freelancers-list/freelancers-list').then((m) => m.FreelancersList),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./freelancer-profile/freelancer-profile').then((m) => m.FreelancerProfilePage),
  },
];
