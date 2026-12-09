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

  // Ermöglicht den Zugriff auf die HTML-Elemente der Komponente
  private readonly hostElement: ElementRef<HTMLElement> = inject(ElementRef);

  // Öffnet das Bestätigungs-Pop-up
  loeschenAnfragen(konto: Benutzerkonto) {
    this.erfolgsmeldung.set('');
    this.passwortAusblenden();
    this.kontoZumLoeschen.set(konto);

    // Öffnet das Dialogfenster und sperrt den Hintergrund
    this.loeschDialog().nativeElement.showModal();
  }

  // Schließt das Pop-up und entfernt die Kontoauswahl
  loeschenAbbrechen() {
    this.loeschDialog().nativeElement.close();
    this.kontoZumLoeschen.set(null);
  }

  // Entfernt das ausgewählte Konto aus den Beispieldaten
  loeschenBestaetigen() {
    const konto = this.kontoZumLoeschen();

    // Prüft, ob tatsächlich ein Konto ausgewählt wurde
    if (!konto) {
      return;
    }

    // Entfernt das Konto aus dem gemeinsamen Datenservice
    this.accountListData.kontoLoeschen(konto.id);

    // Zeigt eine Erfolgsmeldung nach dem Löschen an
    this.erfolgsmeldung.set(
      `Das Konto von ${konto.name} wurde gelöscht (Simulation).`
    );

    // Schließt das Bestätigungs-Pop-up
    this.loeschenAbbrechen();

    // Sucht das Suchfeld und setzt den Tastaturfokus darauf
    this.hostElement.nativeElement
      .querySelector<HTMLInputElement>('#account-search')
      ?.focus();
  }


  // 6. Passwort zurücksetzen

  // Speichert das Konto, für das ein neues Passwort erstellt wurde
  kontoMitNeuemPasswort = signal<Benutzerkonto | null>(null);

  // Speichert das vorübergehend angezeigte Einmal-Passwort
  neuesPasswort = signal('');

  // Simuliert das Zurücksetzen eines Passworts
  passwortZuruecksetzen(konto: Benutzerkonto) {
    this.erfolgsmeldung.set('');
    this.kontoMitNeuemPasswort.set(konto);

    // Festes Beispielpasswort, solange kein Backend angebunden ist
    this.neuesPasswort.set('DemoReset123!');

    // Zeigt eine Erfolgsmeldung nach dem Zurücksetzen an
    this.erfolgsmeldung.set(
      `Das Passwort von ${konto.name} wurde zurückgesetzt (Simulation).`
    );
  }

  // Entfernt das Passwort aus der Anzeige
  passwortAusblenden() {
    this.neuesPasswort.set('');
    this.kontoMitNeuemPasswort.set(null);
  }
}