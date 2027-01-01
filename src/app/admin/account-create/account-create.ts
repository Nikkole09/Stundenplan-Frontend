import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { AccountCreateData } from './account-create-data';
import { AccountListData } from '../account-list/account-list-data';

/**
 * Funktion:
 * Formular zur manuellen Erstellung von Professorenkonten
 * durch eine Administratorin.
 *
 * Die Kontoerstellung erfolgt über das Backend.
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

  // Service zur Kommunikation mit dem Backend
  private readonly accountCreateData = inject(AccountCreateData);

  // Gemeinsamer Datenservice für Kontenlisten und Dashboard
  private readonly accountListData = inject(AccountListData);

  // Ermöglicht das Beenden laufender Abonnements beim Verlassen der Komponente
  private readonly destroyRef = inject(DestroyRef);

  // Eingabedaten des Formulars
  name = '';
  email = '';

  // Meldungen nach dem Absenden des Formulars
  erfolgsmeldung = signal('');
  fehlermeldung = signal('');

  // Einmalige Anzeige des generierten Initialpassworts
  initialpasswort = signal('');

  // Zeigt an, ob gerade ein Professorenkonto erstellt wird
  wirdErstellt = signal(false);

  // Erlaubte Hochschul-Domain für Professorenkonten
  readonly erlaubteDomain = '@htw-berlin.de';

    /**
   * Überprüft die Formulareingaben und erstellt
   * ein neues Professorenkonto über das Backend.
   */
  kontoErstellen(): void {

    // Mehrfaches Absenden während einer laufenden Anfrage verhindern
    if (this.wirdErstellt()) {
      return;
    }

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

        // Laufende Kontoerstellung kennzeichnen
    this.wirdErstellt.set(true);

    // Professorenkonto über das Backend erstellen
    this.accountCreateData.professorenkontoErstellen({
      name,
      email
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.wirdErstellt.set(false))
      )
      .subscribe({
        next: (antwort) => {
          this.erfolgsmeldung.set(
            'Professorenkonto wurde erfolgreich erstellt.'
          );

          // Initialpasswort aus der Backend-Antwort anzeigen
          this.initialpasswort.set(antwort.initialPassword);

                    // Eingabefelder nach erfolgreicher Kontoerstellung leeren
          this.name = '';
          this.email = '';

          // Kontenlisten und Dashboard nach erfolgreicher Erstellung aktualisieren
          this.accountListData.kontenLaden(true);
        },
                error: (fehler: HttpErrorResponse) => {
          this.httpFehlerBehandeln(fehler);
        }
    });
  }

  /**
   * Zeigt abhängig vom HTTP-Status eine verständliche Fehlermeldung an.
   */
  private httpFehlerBehandeln(fehler: HttpErrorResponse): void {
    switch (fehler.status) {
      case 400:
        this.fehlermeldung.set(
          'Bitte überprüfe deine Eingaben.'
        );
        break;

      case 401:
        this.fehlermeldung.set(
          'Deine Sitzung ist ungültig oder abgelaufen. Bitte melde dich erneut an.'
        );
        break;

      case 403:
        this.fehlermeldung.set(
          'Du hast keine Berechtigung, Professorenkonten zu erstellen.'
        );
        break;

      case 409:
        this.fehlermeldung.set(
          'Für diese E-Mail-Adresse existiert bereits ein Benutzerkonto.'
        );
        break;

      case 0:
        this.fehlermeldung.set(
          'Das Backend ist momentan nicht erreichbar.'
        );
        break;

      default:
        this.fehlermeldung.set(
          'Das Professorenkonto konnte nicht erstellt werden. Bitte versuche es später erneut.'
        );
    }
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
   */
  formularZuruecksetzen(): void {
    if (this.wirdErstellt()) {
      return;
    }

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