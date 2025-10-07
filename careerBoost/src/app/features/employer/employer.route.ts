import { Routes } from '@angular/router';

export const EMPLOYER_ROUTES: Routes = [
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/employer-dashboard.component').then(m => m.EmployerDashboardComponent)
  },
  {
    path: 'my-jobs',
    loadComponent: () => import('./pages/my-jobs/my-jobs.component').then(m => m.MyJobsComponent)
  },
  {
    path: 'applications/:jobId',
    loadComponent: () => import('./pages/job-applications/job-applications.component').then(m => m.JobApplicationsComponent)
  },
  {
    path: 'company-profile',
    loadComponent: () => import('./pages/company-profile/company-profile.component').then(m => m.CompanyProfileComponent)
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  }
];