import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

export const adminGuard: CanActivateFn = () => {

  // Holt den AuthService und den Router
  const authService = inject(AuthService);
  const router = inject(Router);

  // Leitet nicht angemeldete Personen zur Anmeldung weiter
  if (!authService.isLoggedIn()) {
    authService.clearToken();
    return router.createUrlTree(['/anmeldung']);
  }

  // Erlaubt Admins den Zugriff auf die Admin-Seite
  if (authService.hasRole('ROLE_ADMIN')) {
    return true;
  }

  // Leitet Professor:innen zur Statistik weiter
  if (authService.hasRole('ROLE_PROF')) {
    return router.createUrlTree(['/statistik']);
  }

  // Leitet Studierende zu ihrer Übersicht weiter
  if (authService.hasRole('ROLE_STUDENT')) {
    return router.createUrlTree(['/uebersicht']);
  }

  // Leitet Personen ohne bekannte Rolle zur Anmeldung weiter
  authService.clearToken();
  return router.createUrlTree(['/anmeldung']);
};