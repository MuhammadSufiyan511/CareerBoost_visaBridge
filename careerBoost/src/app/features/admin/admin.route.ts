import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
  },
  {
    path: 'users',
    loadComponent: () => import('./pages/user-management/user-management.component').then(m => m.UserManagementComponent)
  },
  {
    path: 'jobs',
    loadComponent: () => import('./pages/job-management/job-management.component').then(m => m.JobManagementComponent)
  },
  {
    path: 'applications',
    loadComponent: () => import('./pages/application-management/application-management.component').then(m => m.ApplicationManagementComponent)
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  }
];