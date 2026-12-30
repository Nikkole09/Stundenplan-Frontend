import { Component, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { AccountCreate } from './account-create/account-create';
import { AccountList } from './account-list/account-list';
import { AccountListData } from './account-list/account-list-data';
import { AccountRequests } from './account-requests/account-requests';
import { AccountRequestsData } from './account-requests/account-requests-data';
import { Modules } from './modules/modules';

// Hier wird festgelegt, welche HTML- und CSS-Dateien zu unserer Admin-Komponente gehören
@Component({
  imports: [AccountCreate, AccountList, AccountRequests, Modules],
  providers: [AccountListData],
  selector: 'app-admin',
  styleUrl: './admin.css',
  templateUrl: './admin.html',
})
export class Admin implements OnInit {
  // Speichert, welcher Bereich im Admin-Dashboard gerade geöffnet ist
  // Beim ersten Aufrufen der Seite wird die Übersicht angezeigt
  aktiverBereich = signal('uebersicht');

  // Zugriff auf das eingebundene Kontoerstellungsformular
  private readonly accountCreate = viewChild(AccountCreate);

  // Prüft, ob gerade ein Professorenkonto erstellt wird
  readonly kontoWirdErstellt = computed(() =>
    this.accountCreate()?.wirdErstellt() ?? false
  );

  // Bindet den gemeinsamen Datenservice für die Benutzerkonten ein
  private readonly accountListData = inject(AccountListData);

    // Zeigt die aktuelle Anzahl der Professoren- und Studierendenkonten an
  readonly anzahlProfessoren = this.accountListData.anzahlProfessoren;
  readonly anzahlStudierende = this.accountListData.anzahlStudierende;

  // Übernimmt den Ladezustand und mögliche Fehler
  readonly laedt = this.accountListData.laedt;
  readonly fehler = this.accountListData.fehler;

  // Startet einen neuen Ladeversuch
  kontenErneutLaden(): void {
    this.accountListData.kontenLaden();
  }

  // Holt die Kontoanfragen aus dem gemeinsamen Datenservice
  private readonly accountRequestsData = inject(AccountRequestsData);

  // Zeigt an, wie viele Anfragen noch bearbeitet werden müssen
  readonly anzahlOffeneAnfragen = this.accountRequestsData.anzahlOffeneAnfragen;

  // Lädt die Benutzerkonten beim Öffnen des Admin-Bereichs
  ngOnInit(): void {
    this.accountListData.kontenLaden();
  }

  // Diese Funktion wird aufgerufen, wenn ein Navigationsbutton oder eine Übersichtskarte angeklickt wird.

  // Diese Funktion wird aufgerufen, wenn ein Navigationsbutton oder eine Übersichtskarte angeklickt wird.
  // Der übergebene Bereich wird als aktiver Bereich gespeichert (dadurch wird automatisch der passende Inhalt angezeigt)
  bereichWechseln(bereich: string) {
    // Verhindert einen Ansichtswechsel während der Kontoerstellung
    if (this.kontoWirdErstellt()) {
      return;
    }

    this.aktiverBereich.set(bereich);
  }

}