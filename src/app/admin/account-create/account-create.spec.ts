// Benötigte Angular-Werkzeuge zum Testen einer Komponente
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

// Import der Kontoerstellungs-Komponente
import { AccountCreate } from './account-create';
import { AccountListData } from '../account-list/account-list-data';

/**
 * Funktion:
 * Überprüft die Formularlogik, Eingabevalidierung,
 * Kontoerstellung und Initialpasswortanzeige.
 *
 * Die Tests werden ohne Backend und Datenbank ausgeführt.
 *
 * @author Nicole Eisner
 */

describe('AccountCreate', () => {

  // Zugriff auf die Variablen und Funktionen der Komponente
  let component: AccountCreate;

  // Zugriff auf die HTML-Oberfläche der Komponente
  let fixture: ComponentFixture<AccountCreate>;
    // Zugriff auf die HTTP-Testumgebung
  let httpTesting: HttpTestingController;

  const apiUrl = 'http://localhost:8080/api/admin/professors';
  const kontenApiUrl = 'http://localhost:8080/api/admin/accounts';

  // Simulierte Antwort nach erfolgreicher Kontoerstellung
  const testAntwort = {
    id: 1,
    initialPassword: 'TestPasswort123!'
  };

  // Erstellt vor jedem Test eine neue Komponente
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccountCreate],
      providers: [
        AccountListData,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AccountCreate);
    component = fixture.componentInstance;
    httpTesting = TestBed.inject(HttpTestingController);

    await fixture.whenStable();
  });

    // Prüft, ob alle HTTP-Anfragen bearbeitet wurden
  afterEach(() => {
    httpTesting.verify();
  });

  // Simuliert eine erfolgreiche Kontoerstellung und das Neuladen der Konten
  function erfolgreicheKontoerstellung(): void {
    httpTesting.expectOne(apiUrl).flush(testAntwort, {
      status: 201,
      statusText: 'Created'
    });

    httpTesting.expectOne(kontenApiUrl).flush([]);
  }


  // ==================== Test 1: Komponente erstellen ====================

  it('sollte die Kontoerstellungs-Komponente erstellen', () => {
    expect(component).toBeTruthy();
  });


  // Standardzustand des Formulars

  it('sollte mit leeren Eingabefeldern und Meldungen starten', () => {
    expect(component.name).toBe('');
    expect(component.email).toBe('');
    expect(component.erfolgsmeldung()).toBe('');
    expect(component.fehlermeldung()).toBe('');
    expect(component.initialpasswort()).toBe('');
  });


  // ==================== Test 3: Name als Pflichtfeld ====================

  it('sollte einen leeren Namen ablehnen', () => {
    component.name = '';
    component.email = 'test@htw-berlin.de';

    component.kontoErstellen();

    expect(component.fehlermeldung()).toContain('Pflichtfelder');
    expect(component.erfolgsmeldung()).toBe('');
    expect(component.initialpasswort()).toBe('');
  });


  // ==================== Test 4: E-Mail als Pflichtfeld ====================

  it('sollte eine leere E-Mail-Adresse ablehnen', () => {
    component.name = 'Test Person';
    component.email = '';

    component.kontoErstellen();

    expect(component.fehlermeldung()).toContain('Pflichtfelder');
    expect(component.erfolgsmeldung()).toBe('');
  });


  // ==================== Test 5: Ungültiges E-Mail-Format ====================

  it('sollte eine ungültige E-Mail-Adresse ablehnen', () => {
    component.name = 'Test Person';
    component.email = 'test@';

    component.kontoErstellen();

    expect(component.fehlermeldung()).toContain(
      'gültige E-Mail-Adresse'
    );
    expect(component.erfolgsmeldung()).toBe('');
  });


    // Erfolgreiche Professorenkontoerstellung

  it('sollte ein gültiges Professorenkonto erstellen', () => {
    component.name = 'Test Professor';
    component.email = 'professor@htw-berlin.de';

    component.kontoErstellen();
    erfolgreicheKontoerstellung();

    // Prüft die Erfolgsmeldung und das Initialpasswort
    expect(component.erfolgsmeldung()).toContain(
      'Professorenkonto wurde erfolgreich erstellt'
    );
    expect(component.fehlermeldung()).toBe('');
    expect(component.initialpasswort()).toBe(
      testAntwort.initialPassword
    );

    // Prüft, ob die Eingabefelder anschließend leer sind
    expect(component.name).toBe('');
    expect(component.email).toBe('');
  });


  // ==================== Test 8: Falsche Professoren-Domain ====================

  it('sollte eine Studierenden-E-Mail für Professoren ablehnen', () => {
    component.name = 'Test Professor';
    component.email = 'test@student.htw-berlin.de';

    component.kontoErstellen();

    expect(component.fehlermeldung()).toContain(
      '@htw-berlin.de'
    );
    expect(component.erfolgsmeldung()).toBe('');
    expect(component.initialpasswort()).toBe('');
  });


  // ==================== Test 10: Externe E-Mail-Domain ====================

  it('sollte eine externe E-Mail-Domain ablehnen', () => {
    component.name = 'Test Person';
    component.email = 'test@gmail.com';

    component.kontoErstellen();

    expect(component.fehlermeldung()).toContain(
      '@htw-berlin.de'
    );
    expect(component.erfolgsmeldung()).toBe('');
  });


    // Doppelte E-Mail-Adresse

  it('sollte eine bereits verwendete E-Mail-Adresse ablehnen', () => {
    component.name = 'Test Professor';
    component.email = 'test@htw-berlin.de';

    component.kontoErstellen();

    // Simuliert die Ablehnung durch das Backend
    httpTesting.expectOne(apiUrl).flush(
      'E-Mail ist bereits registriert',
      {
        status: 409,
        statusText: 'Conflict'
      }
    );

    expect(component.fehlermeldung()).toContain(
      'existiert bereits ein Benutzerkonto'
    );
    expect(component.erfolgsmeldung()).toBe('');
    expect(component.initialpasswort()).toBe('');

    // Bei einem Fehler werden die Konten nicht neu geladen
    httpTesting.expectNone(kontenApiUrl);
  });


    // Groß- und Kleinschreibung der E-Mail-Adresse

  it('sollte die E-Mail-Adresse kleingeschrieben an das Backend senden', () => {
    component.name = 'Test Professor';
    component.email = 'TEST@HTW-BERLIN.DE';

    component.kontoErstellen();

    const request = httpTesting.expectOne(apiUrl);

    expect(request.request.body.email).toBe('test@htw-berlin.de');

    request.flush(testAntwort, {
      status: 201,
      statusText: 'Created'
    });

    httpTesting.expectOne(kontenApiUrl).flush([]);
  });


  // ==================== Test 16: Initialpasswort ausblenden ====================

  it('sollte das Initialpasswort ausblenden können', async () => {
    component.name = 'Test Professor';
    component.email = 'test@htw-berlin.de';

    component.kontoErstellen();
    erfolgreicheKontoerstellung();

    expect(component.initialpasswort()).not.toBe('');

    component.initialpasswortAusblenden();

    await fixture.whenStable();

    // Prüft, ob das Passwort vollständig entfernt wurde
    expect(component.initialpasswort()).toBe('');

    const passwordBox = fixture.nativeElement.querySelector(
      '.password-box'
    );

    expect(passwordBox).toBeNull();

  });


  // ==================== Test 17: Formular zurücksetzen ====================

    it('sollte das Formular auf den Anfangszustand zurücksetzen', () => {
    component.name = 'Test Professor';
    component.email = 'test@htw-berlin.de';

    component.formularZuruecksetzen();

    expect(component.name).toBe('');
    expect(component.email).toBe('');
    expect(component.erfolgsmeldung()).toBe('');
    expect(component.fehlermeldung()).toBe('');
    expect(component.initialpasswort()).toBe('');
  });


  // Passwort beim Zurücksetzen entfernen
  it('sollte beim Zurücksetzen das vorherige Passwort entfernen', () => {
    component.name = 'Test Professor';
    component.email = 'test@htw-berlin.de';

    component.kontoErstellen();
    erfolgreicheKontoerstellung();

    expect(component.initialpasswort()).not.toBe('');

    component.formularZuruecksetzen();

    expect(component.initialpasswort()).toBe('');
    expect(component.erfolgsmeldung()).toBe('');
  });


  // Professorenkontoformular ohne Kontotyp-Auswahl
  it('sollte ausschließlich ein Professorenkontoformular anzeigen', async () => {
    fixture.detectChanges();
    await fixture.whenStable();

    const element = fixture.nativeElement;

    // Prüft, dass keine Kontotyp-Auswahl vorhanden ist
    expect(element.querySelector('.account-type')).toBeNull();
    expect(element.querySelector('input[type="radio"]')).toBeNull();

    // Prüft die erforderlichen Eingabefelder
    expect(element.querySelector('#account-name')).not.toBeNull();

    const emailInput = element.querySelector('#account-email');

    expect(emailInput).not.toBeNull();
    expect(emailInput.placeholder).toBe('name@htw-berlin.de');

    // Prüft die Überschrift des Formulars
    expect(element.querySelector('h1').textContent).toContain(
      'Neues Professorenkonto erstellen'
    );
  });
 });