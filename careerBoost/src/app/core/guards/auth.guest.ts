import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const guestGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return true;
  }

  const user = authService.currentUserValue;
  if (user) {
    switch (user.role) {
      case 'employer':
        router.navigate(['/employer/dashboard']);
        break;
      case 'job_seeker':
        router.navigate(['/job-seeker/dashboard']);
        break;
      case 'admin':
        router.navigate(['/admin/dashboard']);
        break;
      default:
        router.navigate(['/']);
    }
  }

  return false;
};