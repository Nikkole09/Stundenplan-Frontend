// Benötigte Angular-Werkzeuge zum Testen einer Komponente
import { ComponentFixture, TestBed } from '@angular/core/testing';

// Import der Kontoerstellungs-Komponente
import { AccountCreate } from './account-create';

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

  // Erstellt vor jedem Test eine neue Komponente
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccountCreate],
    }).compileComponents();

    fixture = TestBed.createComponent(AccountCreate);
    component = fixture.componentInstance;

    await fixture.whenStable();
  });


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


  // ==================== Test 6: Professorenkonto erstellen ====================

  it('sollte ein gültiges Professorenkonto simulieren', () => {
    component.name = 'Test Professor';
    component.email = 'professor@htw-berlin.de';

    component.kontoErstellen();

    // Prüft die Erfolgsmeldung und das Initialpasswort
    expect(component.erfolgsmeldung()).toContain(
      'Professorenkonto wurde erfolgreich erstellt'
    );
    expect(component.fehlermeldung()).toBe('');
    expect(component.initialpasswort()).not.toBe('');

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


  // ==================== Test 11: Doppelte E-Mail-Adresse ====================

  it('sollte eine bereits verwendete E-Mail-Adresse ablehnen', () => {

    // Erstes Konto erstellen
    component.name = 'Test Professor';
    component.email = 'test@htw-berlin.de';

    component.kontoErstellen();

    expect(component.erfolgsmeldung()).not.toBe('');

    // Zweites Konto mit derselben E-Mail-Adresse erstellen
    component.name = 'Andere Person';
    component.email = 'test@htw-berlin.de';

    component.kontoErstellen();

    expect(component.fehlermeldung()).toContain(
      'existiert bereits ein Benutzerkonto'
    );
    expect(component.erfolgsmeldung()).toBe('');
    expect(component.initialpasswort()).toBe('');
  });


  // ==================== Test 12: Groß- und Kleinschreibung ====================

  it('sollte doppelte E-Mails unabhängig von der Schreibweise erkennen', () => {

    // Konto mit kleingeschriebener E-Mail erstellen
    component.name = 'Test Professor';
    component.email = 'test@htw-berlin.de';

    component.kontoErstellen();

    expect(component.erfolgsmeldung()).not.toBe('');

    // Dieselbe E-Mail mit Großbuchstaben verwenden
    component.name = 'Andere Person';
    component.email = 'TEST@HTW-BERLIN.DE';

    component.kontoErstellen();

    expect(component.fehlermeldung()).toContain(
      'existiert bereits ein Benutzerkonto'
    );
    expect(component.erfolgsmeldung()).toBe('');
  });


  // Erlaubte Hochschul-Domain
  it('sollte ausschließlich die Professoren-Domain erlauben', () => {
    expect(component.erlaubteDomain).toBe('@htw-berlin.de');
  });


  // ==================== Test 15: Initialpasswort anzeigen ====================

  it('sollte das Initialpasswort in der Oberfläche anzeigen', async () => {
    component.name = 'Test Professor';
    component.email = 'test@htw-berlin.de';

    component.kontoErstellen();

    await fixture.whenStable();

    // Sucht den Passwortbereich in der HTML-Oberfläche
    const passwordBox = fixture.nativeElement.querySelector(
      '.password-display'
    );

    expect(passwordBox).not.toBeNull();
    expect(passwordBox.textContent).toContain(
      component.initialpasswort()
    );
  });


  // ==================== Test 16: Initialpasswort ausblenden ====================

  it('sollte das Initialpasswort ausblenden können', async () => {
    component.name = 'Test Professor';
    component.email = 'test@htw-berlin.de';

    component.kontoErstellen();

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


  // ==================== Test 20: Duplikatprüfung nach Zurücksetzen ====================

  it('sollte verwendete E-Mails beim Zurücksetzen nicht vergessen', () => {
    component.name = 'Test Professor';
    component.email = 'test@htw-berlin.de';

    component.kontoErstellen();

    expect(component.erfolgsmeldung()).not.toBe('');

    component.formularZuruecksetzen();

    // Versucht erneut, ein Konto mit derselben E-Mail zu erstellen
    component.name = 'Andere Person';
    component.email = 'test@htw-berlin.de';

    component.kontoErstellen();

    expect(component.fehlermeldung()).toContain(
      'existiert bereits ein Benutzerkonto'
    );
  });

});