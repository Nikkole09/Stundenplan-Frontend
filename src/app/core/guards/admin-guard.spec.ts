import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
  UrlTree,
  provideRouter
} from '@angular/router';
import { adminGuard } from './admin-guard';
import { AuthService } from '../auth/auth.service';

describe('AdminGuard', () => {
  let authService: AuthService;
  let router: Router;

  // Erstellt einen Test-Token mit einem bestimmten Ablaufdatum
  function erstelleTestToken(ablaufdatum: number): string {
    const header = btoa(JSON.stringify({
      alg: 'HS256',
      typ: 'JWT'
    }));

    const payload = btoa(JSON.stringify({
      exp: ablaufdatum
    }));

    return `${header}.${payload}.test`;
  }

  // Simuliert eine angemeldete Person mit bestimmten Rollen
  function anmeldungSimulieren(rollen: string[]): void {
    const token = erstelleTestToken(
      Math.floor(Date.now() / 1000) + 3600
    );

    authService.setToken(token, rollen);
  }

  // Führt den Guard für die Admin-Route aus
  function guardAusfuehren() {
    return TestBed.runInInjectionContext(() =>
      adminGuard(
        {} as ActivatedRouteSnapshot,
        { url: '/admin' } as RouterStateSnapshot
      )
    );
  }

  // Prüft, ob der Guard zur erwarteten Seite weiterleitet
  function weiterleitungPruefen(ziel: string): void {
    const ergebnis = guardAusfuehren();

    expect(ergebnis).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(ergebnis as UrlTree)).toBe(ziel);
  }

  // Bereitet die Services vor und entfernt alte Anmeldedaten
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])]
    });

    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);

    authService.clearToken();
  });

  afterEach(() => {
    authService.clearToken();
  });

  // Testet den Zugriff ohne gültige Anmeldung
  it('soll ohne Anmeldung zur Login-Seite weiterleiten', () => {
    weiterleitungPruefen('/anmeldung');
  });

  it('soll einen fehlerhaften Token ablehnen', () => {
    authService.setToken(
      'ungueltiger-test-token',
      ['ROLE_ADMIN']
    );

    weiterleitungPruefen('/anmeldung');
  });

  it('soll einen abgelaufenen Token ablehnen', () => {
    const token = erstelleTestToken(
      Math.floor(Date.now() / 1000) - 3600
    );

    authService.setToken(token, ['ROLE_ADMIN']);

    weiterleitungPruefen('/anmeldung');
  });

  it('soll ungültige Anmeldedaten aus dem Speicher entfernen', () => {
    authService.setToken(
      'ungueltiger-test-token',
      ['ROLE_ADMIN']
    );

    guardAusfuehren();

    expect(authService.getToken()).toBeNull();
    expect(authService.getRoles()).toEqual([]);
  });

  // Testet die Berechtigungen der verschiedenen Benutzerrollen
  it('soll Admins den Zugriff erlauben', () => {
    anmeldungSimulieren(['ROLE_ADMIN']);

    expect(guardAusfuehren()).toBe(true);
  });

  it('soll Studierende zur Übersicht weiterleiten', () => {
    anmeldungSimulieren(['ROLE_STUDENT']);

    weiterleitungPruefen('/uebersicht');
  });

  it('soll Professor:innen zur Statistik weiterleiten', () => {
    anmeldungSimulieren(['ROLE_PROF']);

    weiterleitungPruefen('/statistik');
  });

  it('soll Personen ohne Rolle zur Anmeldung weiterleiten', () => {
    anmeldungSimulieren([]);

    weiterleitungPruefen('/anmeldung');
  });

  it('soll unbekannte Benutzerrollen ablehnen', () => {
    anmeldungSimulieren(['ROLE_UNBEKANNT']);

    weiterleitungPruefen('/anmeldung');
  });

  it('soll bei mehreren Rollen die Admin-Rolle berücksichtigen', () => {
    anmeldungSimulieren(['ROLE_PROF', 'ROLE_ADMIN']);

    expect(guardAusfuehren()).toBe(true);
  });

  // Testet den Zugriff nach dem Abmelden
  it('soll nach dem Logout keinen Admin-Zugriff mehr erlauben', () => {
    anmeldungSimulieren(['ROLE_ADMIN']);

    expect(guardAusfuehren()).toBe(true);

    authService.clearToken();

    weiterleitungPruefen('/anmeldung');
  });
});