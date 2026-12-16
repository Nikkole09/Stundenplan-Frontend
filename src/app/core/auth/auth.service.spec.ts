import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  // 1. Erstellt einen Test-Token mit einem bestimmten Ablaufdatum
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

  function gueltigerTestToken(): string {
    return erstelleTestToken(
      Math.floor(Date.now() / 1000) + 3600
    );
  }

  // 2. Bereitet jeden Test vor und entfernt alte Anmeldedaten
  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);

    service.clearToken();
  });

  afterEach(() => {
    service.clearToken();
  });

  // 3. Testet das Speichern und Auslesen der Anmeldedaten
  it('soll den AuthService erstellen', () => {
    expect(service).toBeTruthy();
  });

  it('soll ohne gespeicherten Token null zurückgeben', () => {
    expect(service.getToken()).toBeNull();
  });

  it('soll einen Token speichern und auslesen', () => {
    const token = gueltigerTestToken();

    service.setToken(token);

    expect(service.getToken()).toBe(token);
  });

  it('soll die Benutzerrollen speichern und auslesen', () => {
    service.setToken(gueltigerTestToken(), ['ROLE_ADMIN']);

    expect(service.getRoles()).toEqual(['ROLE_ADMIN']);
  });

  it('soll mehrere Rollen speichern können', () => {
    service.setToken(gueltigerTestToken(), [
      'ROLE_ADMIN',
      'ROLE_PROF'
    ]);

    expect(service.getRoles()).toEqual([
      'ROLE_ADMIN',
      'ROLE_PROF'
    ]);
  });

  it('soll alte Rollen bei einer neuen Anmeldung ersetzen', () => {
    service.setToken(gueltigerTestToken(), ['ROLE_ADMIN']);
    service.setToken(gueltigerTestToken(), ['ROLE_STUDENT']);

    expect(service.getRoles()).toEqual(['ROLE_STUDENT']);
  });

  it('soll ohne gespeicherte Rollen eine leere Liste zurückgeben', () => {
    expect(service.getRoles()).toEqual([]);
  });

  // 4. Testet das Entfernen der Anmeldedaten
  it('soll beim Logout den Token und die Rollen entfernen', () => {
    service.setToken(gueltigerTestToken(), ['ROLE_ADMIN']);

    service.clearToken();

    expect(service.getToken()).toBeNull();
    expect(service.getRoles()).toEqual([]);
    expect(service.isLoggedIn()).toBe(false);
  });

  // 5. Testet den Anmeldestatus und das Ablaufdatum
  it('soll ohne Token nicht angemeldet sein', () => {
    expect(service.isLoggedIn()).toBe(false);
  });

  it('soll mit einem noch nicht abgelaufenen Test-Token angemeldet sein', () => {
    service.setToken(gueltigerTestToken());

    expect(service.isLoggedIn()).toBe(true);
  });

  it('soll einen abgelaufenen Token ablehnen', () => {
    const token = erstelleTestToken(
      Math.floor(Date.now() / 1000) - 3600
    );

    service.setToken(token);

    expect(service.isLoggedIn()).toBe(false);
  });

  it('soll einen fehlerhaften Token ablehnen', () => {
    service.setToken('ungueltiger-test-token');

    expect(service.isLoggedIn()).toBe(false);
  });

  it('soll einen Token ohne Ablaufdatum ablehnen', () => {
    const payload = btoa(JSON.stringify({
      sub: 'test@htw-berlin.de'
    }));

    service.setToken(`header.${payload}.test`);

    expect(service.isLoggedIn()).toBe(false);
  });

  it('soll einen Token mit fehlerhaftem Payload ablehnen', () => {
    service.setToken('header.!!!.test');

    expect(service.isLoggedIn()).toBe(false);
  });

  // 6. Testet die Prüfung der Benutzerrollen
  it('soll die Admin-Rolle erkennen', () => {
    service.setToken(gueltigerTestToken(), ['ROLE_ADMIN']);

    expect(service.hasRole('ROLE_ADMIN')).toBe(true);
  });

  it('soll Studierenden keine Admin-Rolle zuweisen', () => {
    service.setToken(gueltigerTestToken(), ['ROLE_STUDENT']);

    expect(service.hasRole('ROLE_ADMIN')).toBe(false);
  });

  it('soll Professor:innen keine Admin-Rolle zuweisen', () => {
    service.setToken(gueltigerTestToken(), ['ROLE_PROF']);

    expect(service.hasRole('ROLE_ADMIN')).toBe(false);
  });

  it('soll bei einem abgelaufenen Token keine Rolle erlauben', () => {
    const token = erstelleTestToken(
      Math.floor(Date.now() / 1000) - 3600
    );

    service.setToken(token, ['ROLE_ADMIN']);

    expect(service.hasRole('ROLE_ADMIN')).toBe(false);
  });

  // 7. Testet den Umgang mit fehlerhaft gespeicherten Rollen
  it('soll fehlerhafte Rollendaten abfangen', () => {
    sessionStorage.setItem('roles', 'ungueltiges-json');

    expect(service.getRoles()).toEqual([]);
  });

  it('soll Rollendaten ablehnen, die keine Liste sind', () => {
    sessionStorage.setItem(
      'roles',
      JSON.stringify('ROLE_ADMIN')
    );

    expect(service.getRoles()).toEqual([]);
  });

  it('soll nur Rollen vom Typ String übernehmen', () => {
    sessionStorage.setItem(
      'roles',
      JSON.stringify(['ROLE_ADMIN', 123, null, true])
    );

    expect(service.getRoles()).toEqual(['ROLE_ADMIN']);
  });
});