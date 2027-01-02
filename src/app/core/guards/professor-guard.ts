import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

export const professorGuard: CanActivateFn = () => {

  // holt den AuthService und den Router
  const authService = inject(AuthService);
  const router = inject(Router);

  // wenn man nicht angemeldet ist , wird man zur Anmeldeseite weitergeleitet
  if (!authService.isLoggedIn()) {
    authService.clearToken();
    return router.createUrlTree(['/anmeldung']);
  }

  // nur Professor:innen dürfen auf die Statistik-Seite zugreifen
  if (authService.hasRole('ROLE_PROF')) {
    return true;
  }

  // Stdudierende werden zur Übersicht-Seite weitergeleitet
  if (authService.hasRole('ROLE_STUDENT')) {
    return router.createUrlTree(['/uebersicht']);
  }

  // Admins werden zur Admin-Seite weiterleiten
  if (authService.hasRole('ROLE_ADMIN')) {
    return router.createUrlTree(['/admin']);
  }

  return router.createUrlTree(['/anmeldung']);
};