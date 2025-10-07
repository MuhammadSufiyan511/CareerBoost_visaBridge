import { Routes } from '@angular/router';

export const JOB_SEEKER_ROUTES: Routes = [
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/job-seeker-dashboard.component').then(m => m.JobSeekerDashboardComponent)
  },
  {
    path: 'my-applications',
    loadComponent: () => import('./pages/my-applications/my-applications.component').then(m => m.MyApplicationsComponent)
  },
  {
    path: 'saved-jobs',
    loadComponent: () => import('./pages/saved-jobs/saved-jobs.component').then(m => m.SavedJobsComponent)
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  }
];