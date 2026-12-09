import { Component, inject, signal } from '@angular/core';
import { AccountCreate } from './account-create/account-create';
import { AccountList } from './account-list/account-list';
import { AccountListData } from './account-list/account-list-data';

// Hier wird festgelegt, welche HTML- und CSS-Dateien zu unserer Admin-Komponente gehören
@Component({
  imports: [AccountCreate, AccountList],
  selector: 'app-admin',
  styleUrl: './admin.css',
  templateUrl: './admin.html',
})
export class Admin {
  // Speichert, welcher Bereich im Admin-Dashboard gerade geöffnet ist
  // Beim ersten Aufrufen der Seite wird die Übersicht angezeigt
  aktiverBereich = signal('uebersicht');

  // Bindet den gemeinsamen Datenservice für die Benutzerkonten ein
  private readonly accountListData = inject(AccountListData);

  // Zeigt die aktuelle Anzahl der Professorenkonten an
  readonly anzahlProfessoren = this.accountListData.anzahlProfessoren;

  // Zeigt die aktuelle Anzahl der Studierendenkonten an
  readonly anzahlStudierende = this.accountListData.anzahlStudierende;

  // Diese Funktion wird aufgerufen, wenn ein Navigationsbutton oder eine Übersichtskarte angeklickt wird.
  // Der übergebene Bereich wird als aktiver Bereich gespeichert (dadurch wird automatisch der passende Inhalt angezeigt)
  bereichWechseln(bereich: string) {
    this.aktiverBereich.set(bereich);
  }

}