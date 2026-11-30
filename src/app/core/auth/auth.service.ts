import { Injectable } from '@angular/core';

/**
 * Verwaltet das JWT im Browser.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'token';

  getToken(): string | null {
    return sessionStorage.getItem(this.tokenKey);
  }

  setToken(token: string): void {
    sessionStorage.setItem(this.tokenKey, token);
  }

  clearToken(): void {
    sessionStorage.removeItem(this.tokenKey);
  }

  isLoggedIn(): boolean {
    return this.getToken() !== null;
  }
}
