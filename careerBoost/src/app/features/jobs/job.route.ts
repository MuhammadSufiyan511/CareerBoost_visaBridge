import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';
import { roleGuard } from '@core/guards/auth.role';

export const JOB_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/job-list/job-list.component').then(m => m.JobListComponent)
  },
  {
    path: 'create',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['employer'] },
    loadComponent: () => import('./pages/create-job/create-job.component').then(m => m.CreateJobComponent)
  },
  {
    path: ':id',
    loadComponent: () => import('./pages/job-detail/job-detail.component').then(m => m.JobDetailComponent)
  },
  {
    path: ':id/edit',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['employer'] },
    loadComponent: () => import('./pages/edit-job/edit-job.component').then(m => m.EditJobComponent)
  }
];