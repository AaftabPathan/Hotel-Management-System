import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const allowedRoles = route.data?.['roles'] as Array<string>;
  const user = authService.currentUser();

  if (user && allowedRoles && allowedRoles.includes(user.role)) {
    return true;
  }

  // Not authorized, redirect to home page
  router.navigate(['/']);
  return false;
};
