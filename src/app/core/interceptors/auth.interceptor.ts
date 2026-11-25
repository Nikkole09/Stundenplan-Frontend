import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../auth/auth.service';

/**
 * Fügt das JWT automatisch an geschützte Backend-Anfragen an.
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const authService = inject(AuthService); //1.holterst das Token aus dem AuthService 
  const token = authService.getToken();

  if (!token) {
    return next(request);
  }

  const requestWithToken = request.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`// schickt es mit der anfrage,damit das Backend mich erkennt 
    }
  });

  return next(requestWithToken);
};