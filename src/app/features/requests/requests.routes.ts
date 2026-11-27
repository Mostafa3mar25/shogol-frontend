import { Routes } from '@angular/router';

export const REQUESTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./requests-list/requests-list').then((m) => m.RequestsList),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./request-details/request-details').then((m) => m.RequestDetailsPage),
  },
];
