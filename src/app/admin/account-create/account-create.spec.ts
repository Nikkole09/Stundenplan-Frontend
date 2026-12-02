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


  // ==================== Test 2: Standardzustand ====================

  it('sollte standardmäßig Professor auswählen', () => {
    expect(component.kontotyp).toBe('professor');
    expect(component.name).toBe('');
    expect(component.email).toBe('');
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


  // ==================== Test 7: Studierendenkonto erstellen ====================

  it('sollte ein gültiges Studierendenkonto simulieren', () => {
    component.kontotypWechseln('studierende');
    component.name = 'Test Studentin';
    component.email = 'studentin@student.htw-berlin.de';

    component.kontoErstellen();

    expect(component.erfolgsmeldung()).toContain(
      'Studierendenkonto wurde erfolgreich erstellt'
    );
    expect(component.fehlermeldung()).toBe('');

    // Studierendenkonten erhalten momentan keine Passwortanzeige
    expect(component.initialpasswort()).toBe('');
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


  // ==================== Test 9: Falsche Studierenden-Domain ====================

  it('sollte eine Professoren-E-Mail für Studierende ablehnen', () => {
    component.kontotypWechseln('studierende');
    component.name = 'Test Studentin';
    component.email = 'test@htw-berlin.de';

    component.kontoErstellen();

    expect(component.fehlermeldung()).toContain(
      '@student.htw-berlin.de'
    );
    expect(component.erfolgsmeldung()).toBe('');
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


  // ==================== Test 13: Kontotyp wechseln ====================

  it('sollte beim Kontotypwechsel die Eingabefelder leeren', () => {
    component.name = 'Test Professor';
    component.email = 'test@htw-berlin.de';

    component.kontotypWechseln('studierende');

    expect(component.kontotyp).toBe('studierende');
    expect(component.name).toBe('');
    expect(component.email).toBe('');
    expect(component.erfolgsmeldung()).toBe('');
    expect(component.fehlermeldung()).toBe('');
    expect(component.initialpasswort()).toBe('');
  });


  // ==================== Test 14: Dynamische E-Mail-Domain ====================

  it('sollte die erlaubte Domain an den Kontotyp anpassen', () => {
    expect(component.erlaubteDomain).toBe('@htw-berlin.de');

    component.kontotypWechseln('studierende');

    expect(component.erlaubteDomain).toBe(
      '@student.htw-berlin.de'
    );

    component.kontotypWechseln('professor');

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
    component.kontotypWechseln('studierende');
    component.name = 'Test Studentin';
    component.email = 'test@student.htw-berlin.de';

    component.formularZuruecksetzen();

    expect(component.kontotyp).toBe('professor');
    expect(component.name).toBe('');
    expect(component.email).toBe('');
    expect(component.erfolgsmeldung()).toBe('');
    expect(component.fehlermeldung()).toBe('');
    expect(component.initialpasswort()).toBe('');
  });


  // ==================== Test 18: Passwort beim Kontotypwechsel entfernen ====================

  it('sollte beim Kontotypwechsel das vorherige Passwort entfernen', () => {
    component.name = 'Test Professor';
    component.email = 'test@htw-berlin.de';

    component.kontoErstellen();

    expect(component.initialpasswort()).not.toBe('');

    component.kontotypWechseln('studierende');

    expect(component.initialpasswort()).toBe('');
    expect(component.erfolgsmeldung()).toBe('');
  });


  // ==================== Test 19: Kontotyp über Oberfläche wechseln ====================

  it('sollte beim Anklicken eines Kontotyps die Eingaben leeren', async () => {
    component.name = 'Test Professor';
    component.email = 'test@htw-berlin.de';

    fixture.detectChanges();
    await fixture.whenStable();

    // Sucht den Radio-Button für Studierende
    const radio = fixture.nativeElement.querySelector(
      'input[type="radio"][value="studierende"]'
    );

    // Simuliert einen Klick auf den Radio-Button
    radio.click();

    await fixture.whenStable();

    expect(component.kontotyp).toBe('studierende');
    expect(component.name).toBe('');
    expect(component.email).toBe('');

    // Prüft zusätzlich die sichtbaren Eingabefelder
    const nameInput = fixture.nativeElement.querySelector(
      '#account-name'
    );

    const emailInput = fixture.nativeElement.querySelector(
      '#account-email'
    );

    expect(nameInput.value).toBe('');
    expect(emailInput.value).toBe('');
    expect(emailInput.placeholder).toBe(
      'name@student.htw-berlin.de'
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