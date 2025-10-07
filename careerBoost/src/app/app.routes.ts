import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/auth.role';
import { guestGuard } from './core/guards/auth.guest';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/pages/landing/landing.component').then(m => m.LandingComponent)
  },
  {
    path: 'auth',
    canActivate: [guestGuard],
    loadChildren: () => import('../app/features/auth/auth.route').then(m => m.AUTH_ROUTES)
  },
  // {
  //   path: 'jobs',
  //   loadChildren: () => import('./features/jobs/jobs.routes').then(m => m.JOB_ROUTES)
  // },
  // {
  //   path: 'profile',
  //   canActivate: [authGuard],
  //   loadChildren: () => import('./features/profile/profile.routes').then(m => m.PROFILE_ROUTES)
  // },
  // {
  //   path: 'employer',
  //   canActivate: [authGuard, roleGuard],
  //   data: { roles: ['employer'] },
  //   loadChildren: () => import('./features/employer/employer.routes').then(m => m.EMPLOYER_ROUTES)
  // },
  // {
  //   path: 'job-seeker',
  //   canActivate: [authGuard, roleGuard],
  //   data: { roles: ['job_seeker'] },
  //   loadChildren: () => import('./features/job-seeker/job-seeker.routes').then(m => m.JOB_SEEKER_ROUTES)
  // },
  // {
  //   path: 'admin',
  //   canActivate: [authGuard, roleGuard],
  //   data: { roles: ['admin'] },
  //   loadChildren: () => import('./features/admin/admin.routes').then(m => m.ADMIN_ROUTES)
  // },
  {
    path: '**',
    redirectTo: ''
  }
];