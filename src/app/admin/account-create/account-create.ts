import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

/**
 * Funktion:
 * Formular zur manuellen Erstellung von Professorenkonten
 * durch eine Administratorin.
 *
 * Die Kontoerstellung wird vorerst ohne Backend simuliert.
 *
 * @author Nicole Eisner
 */

@Component({
  imports: [FormsModule],
  selector: 'app-account-create',
  styleUrl: './account-create.css',
  templateUrl: './account-create.html',
})
export class AccountCreate {

  // Eingabedaten des Formulars
  name = '';
  email = '';

  // Meldungen nach dem Absenden des Formulars
  erfolgsmeldung = signal('');
  fehlermeldung = signal('');

  // Einmalige Anzeige des generierten Initialpassworts
  initialpasswort = signal('');

  // Bereits verwendete E-Mail-Adressen für die Simulation
  // Später übernimmt das Backend diese Überprüfung
  private verwendeteEmails = new Set<string>();

  // Erlaubte Hochschul-Domain für Professorenkonten
  readonly erlaubteDomain = '@htw-berlin.de';

  /**
   * Überprüft die Formulareingaben und simuliert
   * die Erstellung eines neuen Professorenkontos.
   */
  kontoErstellen(): void {

    // Vorherige Meldungen und Initialpasswort zurücksetzen
    this.meldungenZuruecksetzen();

    // Leerzeichen entfernen und E-Mail vereinheitlichen
    const name = this.name.trim();
    const email = this.email.trim().toLowerCase();

    // Prüfen, ob alle Pflichtfelder ausgefüllt sind
    if (!name || !email) {
      this.fehlermeldung.set(
        'Bitte fülle alle Pflichtfelder aus.'
      );
      return;
    }

    // Allgemeines Format der E-Mail-Adresse überprüfen
    const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailFormat.test(email)) {
      this.fehlermeldung.set(
        'Bitte gib eine gültige E-Mail-Adresse ein.'
      );
      return;
    }

    // Prüfen, ob die E-Mail-Adresse zur erlaubten Hochschul-Domain gehört
    if (!email.endsWith(this.erlaubteDomain)) {
      this.fehlermeldung.set(
        `Die E-Mail-Adresse muss auf ${this.erlaubteDomain} enden.`
      );
      return;
    }

    // Prüfen, ob die E-Mail-Adresse bereits verwendet wurde
    if (this.verwendeteEmails.has(email)) {
      this.fehlermeldung.set(
        'Für diese E-Mail-Adresse existiert bereits ein Benutzerkonto.'
      );
      return;
    }

        // Professorenkontoerstellung vorerst ohne Backend simulieren
    this.erfolgsmeldung.set(
      'Professorenkonto wurde erfolgreich erstellt (Simulation).'
    );

    // Beispielpasswort ausschließlich zum Testen der Oberfläche
    // Später wird das tatsächliche Passwort vom Backend geliefert
    this.initialpasswort.set('DemoPasswort123!');

    // E-Mail-Adresse für die simulierte Duplikatprüfung merken
    this.verwendeteEmails.add(email);

    // Eingabefelder nach erfolgreicher Kontoerstellung leeren
    this.name = '';
    this.email = '';
  }

  /**
   * Entfernt vorherige Meldungen und das Initialpasswort.
   */
  meldungenZuruecksetzen(): void {
    this.erfolgsmeldung.set('');
    this.fehlermeldung.set('');
    this.initialpasswort.set('');
  }

    /**
   * Setzt das Formular auf den Anfangszustand zurück.
   * Bereits verwendete E-Mail-Adressen bleiben erhalten.
   */
  formularZuruecksetzen(): void {
    this.name = '';
    this.email = '';
    this.meldungenZuruecksetzen();
  }

  /**
   * Entfernt das angezeigte Initialpasswort aus der Oberfläche.
   */
  initialpasswortAusblenden(): void {
    this.initialpasswort.set('');
  }

}