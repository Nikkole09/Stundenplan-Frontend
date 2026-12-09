import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TestScheduler } from 'rxjs/testing';

import { PasswortReset } from './passwort-reset';

// Testkomponente für die Weiterleitung zur Anmeldeseite
@Component({
  standalone: true,
  template: '<h1>Anmeldung</h1>'
})
class AnmeldungTest {}

describe('PasswortReset', () => {

  let component: PasswortReset;
  let harness: RouterTestingHarness;
  let httpMock: HttpTestingController;

  const apiUrl =
    'http://localhost:8080/api/auth/passwort-neu-setzen';

  const testToken = 'gueltiger-test-token';
  const testPasswort = 'Testpasswort123';

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [PasswortReset],

      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),

        provideRouter([
          {
            path: 'passwort-neu-setzen',
            component: PasswortReset
          },
          {
            path: 'anmeldung',
            component: AnmeldungTest
          }
        ])
      ]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);

    harness = await RouterTestingHarness.create();

    component = await harness.navigateByUrl(
      '/passwort-neu-setzen?token=' + testToken,
      PasswortReset
    );

    await harness.fixture.whenStable();
    harness.detectChanges();
  });

  // Überprüft, ob alle HTTP-Anfragen bearbeitet wurden
  afterEach(() => {
    httpMock.verify();
  });

  // Hilfsmethode für gültige Passworteingaben
  function gueltigePasswoerterEintragen(): void {
    component.neuesPasswort = testPasswort;
    component.passwortBestaetigung = testPasswort;
  }

  // 1. Erstellung der Komponente überprüfen
  it('soll die Komponente erfolgreich erstellen', () => {

    expect(component).toBeTruthy();

  });

  // 2. Automatische Token-Übernahme überprüfen
  it('soll den Reset-Token automatisch aus der URL übernehmen', () => {

    expect(component.token).toBe(testToken);

    const tokenFeld =
      harness.routeNativeElement!
        .querySelector<HTMLInputElement>('#token')!;

    expect(tokenFeld.value).toBe(testToken);
    expect(tokenFeld.readOnly).toBe(true);

  });

  // 3. Fehlenden Token überprüfen
  it('soll bei fehlendem Token eine Fehlermeldung anzeigen', async () => {

    await harness.navigateByUrl('/anmeldung');

    component = await harness.navigateByUrl(
      '/passwort-neu-setzen',
      PasswortReset
    );

    harness.detectChanges();

    expect(component.token).toBe('');

    expect(harness.routeNativeElement?.textContent)
      .toContain('Der Reset-Link ist unvollständig.');

    const button =
      harness.routeNativeElement!
        .querySelector<HTMLButtonElement>('.reset-button')!;

    expect(button.disabled).toBe(true);

    gueltigePasswoerterEintragen();
    component.passwortAendern();

    expect(component.fehlermeldung)
      .toBe('Der Reset-Token fehlt oder ist ungültig.');

    httpMock.expectNone(apiUrl);

  });

  // 4. Zu langen Token überprüfen
  it('soll einen Token mit mehr als 128 Zeichen ablehnen', () => {

    component.token = 'a'.repeat(129);

    gueltigePasswoerterEintragen();

    component.passwortAendern();

    expect(component.fehlermeldung)
      .toBe('Der Reset-Token fehlt oder ist ungültig.');

    httpMock.expectNone(apiUrl);

  });

  // 5. Pflichtfelder überprüfen
  it('soll leere Passwortfelder ablehnen', () => {

    component.neuesPasswort = '';
    component.passwortBestaetigung = '';

    component.passwortAendern();

    expect(component.fehlermeldung)
      .toBe('Bitte fülle beide Felder aus.');

    httpMock.expectNone(apiUrl);

  });

  // 6. Mindestlänge des Passworts überprüfen
  it('soll Passwörter mit weniger als 8 Zeichen ablehnen', () => {

    component.neuesPasswort = 'Test123';
    component.passwortBestaetigung = 'Test123';

    component.passwortAendern();

    expect(component.fehlermeldung)
      .toBe('Das Passwort muss mindestens 8 Zeichen enthalten.');

    httpMock.expectNone(apiUrl);

  });

  // 7. Maximale Passwortlänge für BCrypt überprüfen
  it('soll Passwörter mit mehr als 72 Bytes ablehnen', () => {

    component.neuesPasswort = 'ä'.repeat(37);

    component.passwortBestaetigung =
      component.neuesPasswort;

    component.passwortAendern();

    expect(component.fehlermeldung)
      .toBe('Das Passwort ist zu lang.');

    httpMock.expectNone(apiUrl);

  });

  // 8. Übereinstimmung der Passwörter überprüfen
  it('soll unterschiedliche Passwörter ablehnen', () => {

    component.neuesPasswort = 'Testpasswort123';
    component.passwortBestaetigung = 'Testpasswort456';

    component.passwortAendern();

    expect(component.fehlermeldung)
      .toBe('Die Passwörter stimmen nicht überein.');

    httpMock.expectNone(apiUrl);

  });

  // 9. HTTP-POST-Anfrage überprüfen
  it('soll den Token und das neue Passwort per POST übermitteln', () => {

    gueltigePasswoerterEintragen();

    component.passwortAendern();

    const request = httpMock.expectOne(apiUrl);

    expect(request.request.method).toBe('POST');

    expect(request.request.body).toEqual({
      token: testToken,
      neuesPasswort: testPasswort
    });

    request.flush({
      message: 'Passwort wurde geändert.'
    });

  });

  // 10. Erfolgreiche Passwortänderung überprüfen
  it('soll eine erfolgreiche Passwortänderung verarbeiten', () => {

    gueltigePasswoerterEintragen();

    component.passwortAendern();

    const request = httpMock.expectOne(apiUrl);

    request.flush({
      message: 'Passwort wurde geändert.'
    });

    harness.detectChanges();

    expect(component.erfolgreich).toBe(true);
    expect(component.laedt).toBe(false);
    expect(component.fehlermeldung).toBe('');

    expect(component.hinweis)
      .toContain('Passwort wurde geändert.');

    expect(component.neuesPasswort).toBe('');
    expect(component.passwortBestaetigung).toBe('');

    expect(harness.routeNativeElement?.textContent)
      .toContain('Passwort erfolgreich geändert!');

  });

  // 11. Ungültigen oder abgelaufenen Token überprüfen
  it('soll bei HTTP-Status 400 eine Fehlermeldung anzeigen', () => {

    gueltigePasswoerterEintragen();

    component.passwortAendern();

    const request = httpMock.expectOne(apiUrl);

    request.flush(
      { message: 'Reset-Token ungültig oder abgelaufen.' },
      {
        status: 400,
        statusText: 'Bad Request'
      }
    );

    harness.detectChanges();

    expect(component.laedt).toBe(false);
    expect(component.erfolgreich).toBe(false);

    expect(component.fehlermeldung).toBe(
      'Der Reset-Token ist ungültig oder abgelaufen ' +
      'oder das Passwort erfüllt die Anforderungen nicht.'
    );

    expect(harness.routeNativeElement?.textContent)
      .toContain('Der Reset-Token ist ungültig oder abgelaufen');

  });

  // 12. Fehlende Backend-Verbindung überprüfen
  it('soll bei einem Verbindungsfehler eine Fehlermeldung anzeigen', () => {

    gueltigePasswoerterEintragen();

    component.passwortAendern();

    const request = httpMock.expectOne(apiUrl);

    request.error(new ProgressEvent('error'));

    expect(component.laedt).toBe(false);
    expect(component.erfolgreich).toBe(false);

    expect(component.fehlermeldung)
      .toBe('Die Verbindung zum Backend ist fehlgeschlagen.');

  });

  // 13. Allgemeine Backend-Fehler überprüfen
  it('soll bei einem Serverfehler eine Fehlermeldung anzeigen', () => {

    gueltigePasswoerterEintragen();

    component.passwortAendern();

    const request = httpMock.expectOne(apiUrl);

    request.flush(
      {},
      {
        status: 500,
        statusText: 'Internal Server Error'
      }
    );

    expect(component.laedt).toBe(false);
    expect(component.erfolgreich).toBe(false);

    expect(component.fehlermeldung).toBe(
      'Das Passwort konnte nicht geändert werden. ' +
      'Bitte versuche es erneut.'
    );

  });

  // 14. Mehrfaches Absenden während des Ladevorgangs verhindern
  it('soll mehrfaches Absenden während des Ladevorgangs verhindern', () => {

    gueltigePasswoerterEintragen();

    component.passwortAendern();

    expect(component.laedt).toBe(true);

    component.passwortAendern();

    // Es darf nur eine HTTP-Anfrage vorhanden sein
    const request = httpMock.expectOne(apiUrl);

    request.flush({
      message: 'Passwort wurde geändert.'
    });

    expect(component.laedt).toBe(false);

  });

  // 15. Erneutes Absenden nach erfolgreicher Änderung verhindern
  it('soll erneutes Absenden nach erfolgreicher Passwortänderung verhindern', () => {

    gueltigePasswoerterEintragen();

    component.passwortAendern();

    const request = httpMock.expectOne(apiUrl);

    request.flush({
      message: 'Passwort wurde geändert.'
    });

    expect(component.erfolgreich).toBe(true);

    gueltigePasswoerterEintragen();

    component.passwortAendern();

    httpMock.expectNone(apiUrl);

    harness.detectChanges();

    const button =
      harness.routeNativeElement!
        .querySelector<HTMLButtonElement>('.reset-button')!;

    expect(button.disabled).toBe(true);

  });

  // 16. Automatische Weiterleitung überprüfen
  it('soll nach vier Sekunden zur Anmeldung weiterleiten', async () => {

    const router = TestBed.inject(Router);

    const scheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });

    const originalNavigate = router.navigate.bind(router);

    let navigation: Promise<boolean> | undefined;
    let zeitpunkt = -1;

    router.navigate = (commands, extras) => {

      zeitpunkt = scheduler.now();

      expect(commands).toEqual(['/anmeldung']);
      expect(extras?.replaceUrl).toBe(true);

      navigation = originalNavigate(commands, extras);

      return navigation;
    };

    try {

      scheduler.run(({ flush }) => {

        gueltigePasswoerterEintragen();

        component.passwortAendern();

        const request = httpMock.expectOne(apiUrl);

        request.flush({
          message: 'Passwort wurde geändert.'
        });

        // Noch keine sofortige Weiterleitung
        expect(zeitpunkt).toBe(-1);

        // Vier Sekunden simulieren
        flush();

        expect(zeitpunkt).toBe(4000);

      });

      await navigation;

      expect(router.url).toBe('/anmeldung');

    } finally {

      router.navigate = originalNavigate;

    }

  });

  // 17. Sichtbarkeit des Passworts überprüfen
  it('soll die Sichtbarkeit des neuen Passworts umschalten', () => {

    expect(component.passwortSichtbar).toBe(false);

    component.passwortSichtbarkeitUmschalten();

    expect(component.passwortSichtbar).toBe(true);

    component.passwortSichtbarkeitUmschalten();

    expect(component.passwortSichtbar).toBe(false);

  });

  // 18. Sichtbarkeit der Passwortbestätigung überprüfen
  it('soll die Sichtbarkeit der Passwortbestätigung umschalten', () => {

    expect(component.bestaetigungSichtbar).toBe(false);

    component.bestaetigungSichtbarkeitUmschalten();

    expect(component.bestaetigungSichtbar).toBe(true);

    component.bestaetigungSichtbarkeitUmschalten();

    expect(component.bestaetigungSichtbar).toBe(false);

  });

});