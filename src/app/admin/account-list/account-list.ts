import { Component, computed, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { AccountListData } from './account-list-data';
import type { Benutzerkonto, Kontotyp } from './account-list-data';

@Component({
  selector: 'app-account-list',
  imports: [],
  templateUrl: './account-list.html',
  styleUrl: './account-list.css',
})
export class AccountList {

  // 1. Kontotyp und Datenservice

  // Wird vom Admin-Dashboard übergeben
  kontotyp = input<Kontotyp>('professor');

  // Bindet den gemeinsamen Datenservice ein
  private readonly accountListData = inject(AccountListData);

  // Liest die Benutzerkonten aus dem gemeinsamen Service
  readonly konten = this.accountListData.konten;
    // Übernimmt den Ladezustand und mögliche Fehler aus dem Datenservice
  readonly laedt = this.accountListData.laedt;
  readonly fehler = this.accountListData.fehler;

  // Startet einen neuen Ladeversuch
  kontenErneutLaden(): void {
    this.accountListData.kontenLaden();
  }


  // 2. Suchfunktion und Filterung

  // Speichert den eingegebenen Suchbegriff
  suchbegriff = signal('');

  // Zeigt nur Konten des aktuell ausgewählten Kontotyps
  kontenNachTyp = computed(() =>
    this.konten().filter(konto =>
      konto.typ === this.kontotyp()
    )
  );

  // Filtert die Konten nach Name oder E-Mail-Adresse
  gefilterteKonten = computed(() => {
    const suche = this.suchbegriff().trim().toLowerCase();

    return this.kontenNachTyp().filter(konto =>
      konto.name.toLowerCase().includes(suche) ||
      konto.email.toLowerCase().includes(suche)
    );
  });

  // Aktualisiert den Suchbegriff bei jeder Eingabe
  sucheAktualisieren(wert: string) {
    this.suchbegriff.set(wert);
  }

  // Leert das Suchfeld
  sucheZuruecksetzen() {
    this.suchbegriff.set('');
  }


  // 3. Überschrift und Kontoanzahl

  // Passt die Überschrift an den Kontotyp an
  ueberschrift = computed(() =>
    this.kontotyp() === 'professor'
      ? 'Professor:innen'
      : 'Studierende'
  );

  // Anzahl aller Konten des ausgewählten Kontotyps
  gesamtanzahl = computed(() =>
    this.kontenNachTyp().length
  );

  // Anzahl der Konten, die zur aktuellen Suche passen
  trefferanzahl = computed(() =>
    this.gefilterteKonten().length
  );


  // 4. Meldungen

  // Speichert die Rückmeldung nach einer Kontoaktion
  erfolgsmeldung = signal('');


  // 5. Konto löschen

  // Speichert das Konto, das gelöscht werden soll
  kontoZumLoeschen = signal<Benutzerkonto | null>(null);

  // Ermöglicht den Zugriff auf das Dialogfenster im HTML
  private readonly loeschDialog =
    viewChild.required<ElementRef<HTMLDialogElement>>('loeschDialog');

    // Wird in US10.3 wieder aktiviert
  loeschenAnfragen(_konto: Benutzerkonto) {
    return;
  }

  // Schließt das Pop-up und entfernt die Kontoauswahl
  loeschenAbbrechen() {
    this.loeschDialog().nativeElement.close();
    this.kontoZumLoeschen.set(null);
  }

    // Wird in US10.3 mit dem Backend verbunden
  loeschenBestaetigen() {
    this.loeschenAbbrechen();
  }

  // 6. Passwort zurücksetzen

  // Speichert das Konto, für das ein neues Passwort erstellt wurde
  kontoMitNeuemPasswort = signal<Benutzerkonto | null>(null);

  // Speichert das vorübergehend angezeigte Einmal-Passwort
  neuesPasswort = signal('');

    // Wird in US10.3 mit dem Backend verbunden
  passwortZuruecksetzen(_konto: Benutzerkonto) {
    return;
  }

  // Entfernt das Passwort aus der Anzeige
  passwortAusblenden() {
    this.neuesPasswort.set('');
    this.kontoMitNeuemPasswort.set(null);
  }
}