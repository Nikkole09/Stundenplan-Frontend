import { Injectable } from '@angular/core';

/**
 * Verwaltet das JWT im Browser.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'token';
  private readonly rolesKey = 'roles';

  // Liest den gespeicherten Token aus
  getToken(): string | null {
    return sessionStorage.getItem(this.tokenKey);
  }

    // Speichert den Token und die Rollen nach der Anmeldung
  setToken(token: string, rollen: string[] = []): void {
    sessionStorage.setItem(this.tokenKey, token);
    sessionStorage.setItem(this.rolesKey, JSON.stringify(rollen));
  }

    // Entfernt beim Abmelden den Token und die Rollen
  clearToken(): void {
    sessionStorage.removeItem(this.tokenKey);
    sessionStorage.removeItem(this.rolesKey);
  }

    // Prüft, ob ein Token vorhanden und noch nicht abgelaufen ist
  isLoggedIn(): boolean {
    const token = this.getToken();

    if (!token) {
      return false;
    }

    try {
      const teile = token.split('.');

      if (teile.length !== 3 || teile.some(teil => !teil)) {
        return false;
      }

      const payload = JSON.parse(
        atob(teile[1].replace(/-/g, '+').replace(/_/g, '/'))
      );

      return typeof payload.exp === 'number'
        && payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  // 5. Liest die gespeicherten Benutzerrollen aus
  getRoles(): string[] {
    try {
      const rollen = JSON.parse(
        sessionStorage.getItem(this.rolesKey) ?? '[]'
      );

      return Array.isArray(rollen)
        ? rollen.filter(rolle => typeof rolle === 'string')
        : [];
    } catch {
      return [];
    }
  }

  // 6. Prüft, ob die angemeldete Person eine bestimmte Rolle hat
  hasRole(rolle: string): boolean {
    return this.isLoggedIn() && this.getRoles().includes(rolle);
  }
}