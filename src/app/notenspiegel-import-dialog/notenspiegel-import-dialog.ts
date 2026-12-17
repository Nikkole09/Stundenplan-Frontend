import { Component, EventEmitter, Output } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

// Ein Eintrag in der Vorschau-Tabelle
interface VorschauEintrag {
  modulname: string;
  note: number | null;
  status: string;
  ausgewaehlt: boolean;

  // Originaler Eintrag vom Backend, damit wir ihn beim Bestätigen zurückschicken können
  original: any;
}

@Component({
  selector: 'app-notenspiegel-import-dialog',
  standalone: true,
  templateUrl: './notenspiegel-import-dialog.html',
  styleUrls: ['./notenspiegel-import-dialog.css']
})
export class NotenspiegelImportDialog {

  // Wird ausgelöst, wenn der Dialog geschlossen wird
  @Output() geschlossen = new EventEmitter<void>();

  // Wird ausgelöst, wenn der Import erfolgreich war
  @Output() importiert = new EventEmitter<void>();

  // Schritt 1 ist der Upload und Schritt 2 ist die Vorschau
  schritt = 1;

  // Ausgewählte PDF-Datei
  datei: File | null = null;
  dateiName = '';

  // Einträge aus der Vorschau vom Backend
  eintraege: VorschauEintrag[] = [];

  // Fehlermeldung und Erfolgsmeldung im Dialog
  fehler = '';
  erfolgsNachricht = '';

  // True, solange das Backend noch antwortet
  laedt = false;

  constructor(private http: HttpClient) {}

  // Zählt, wie viele Einträge gerade angehakt sind
  get anzahlAusgewaehlt(): number {
    return this.eintraege.filter(eintrag => eintrag.ausgewaehlt).length;
  }

  // Dialog schließen, ohne etwas zu speichern
  schliessen(): void {
    this.geschlossen.emit();
  }

  // Wird aufgerufen, wenn der User eine Datei auswählt
  dateiAusgewaehlt(event: Event): void {
    const input = event.target as HTMLInputElement;
    const ausgewaehlteDatei = input.files?.[0];

    // Alte Meldungen zurücksetzen
    this.fehler = '';
    this.erfolgsNachricht = '';

    // Keine Datei ausgewählt
    if (!ausgewaehlteDatei) {
      return;
    }

    // Nur PDF-Dateien sind erlaubt
    if (ausgewaehlteDatei.type !== 'application/pdf' && !ausgewaehlteDatei.name.toLowerCase().endsWith('.pdf')) {
      this.fehler = 'Bitte wähle eine PDF-Datei aus.';
      this.datei = null;
      this.dateiName = '';
      return;
    }

    // Die Datei darf höchstens 10 MB groß sein
    if (ausgewaehlteDatei.size > 10 * 1024 * 1024) {
      this.fehler = 'Die Datei darf höchstens 10 MB groß sein.';
      this.datei = null;
      this.dateiName = '';
      return;
    }

    // Datei merken, damit sie später an das Backend geschickt werden kann
    this.datei = ausgewaehlteDatei;
    this.dateiName = ausgewaehlteDatei.name;
  }

  // PDF an das Backend schicken und Vorschau anzeigen
  vorschauAnzeigen(): void {
    // Ohne Datei oder während des Ladens nichts machen
    if (!this.datei || this.laedt) {
      return;
    }

    // Alte Meldungen zurücksetzen und Ladezustand starten
    this.fehler = '';
    this.erfolgsNachricht = '';
    this.laedt = true;

    // PDF als FormData verpacken, weil es eine Datei ist
    const formData = new FormData();
    formData.append('datei', this.datei);
    formData.append('file', this.datei);

    // Vorschau-Endpunkt im Backend aufrufen, hier wird noch nichts gespeichert
    this.http.post<any>('http://localhost:8080/api/notenspiegel/vorschau', formData, {
      headers: this.authHeaders()
    }).subscribe({
      next: (antwort) => {
        // Antwort kann eine Liste sein oder ein Objekt mit eintraege
        const liste = Array.isArray(antwort) ? antwort : antwort.eintraege ?? [];

        // Einträge vom Backend in unsere Tabellen-Einträge umwandeln
        this.eintraege = liste.map((eintrag: any) => this.eintragUmwandeln(eintrag));

        // Zu Schritt 2 wechseln und Ladezustand beenden
        this.schritt = 2;
        this.laedt = false;
      },
      error: (fehler) => {
        // Fehlermeldung vom Backend anzeigen oder eigene Meldung nehmen
        this.fehler = fehler.error?.nachricht ?? fehler.error?.message ?? 'Die PDF konnte nicht gelesen werden.';
        this.laedt = false;
      }
    });
  }

  // Häkchen bei einem Eintrag an- oder ausmachen
  eintragUmschalten(eintrag: VorschauEintrag): void {
    // VORHANDEN und NICHT_ZUGEORDNET dürfen nicht ausgewählt werden
    if (eintrag.status === 'VORHANDEN' || eintrag.status === 'NICHT_ZUGEORDNET') {
      return;
    }

    eintrag.ausgewaehlt = !eintrag.ausgewaehlt;
  }

  // Ausgewählte Einträge an das Backend schicken und speichern
  importBestaetigen(): void {
    // Ohne Auswahl oder während des Ladens nichts machen
    if (this.anzahlAusgewaehlt === 0 || this.laedt) {
      return;
    }

    // Alte Meldungen zurücksetzen und Ladezustand starten
    this.fehler = '';
    this.erfolgsNachricht = '';
    this.laedt = true;

    // Nur die angehakten Einträge nehmen
    const ausgewaehlteEintraege = this.eintraege.filter(eintrag => eintrag.ausgewaehlt);

    // Prüfen, ob ein KONFLIKT dabei ist
    const hatKonflikt = ausgewaehlteEintraege.some(eintrag => eintrag.status === 'KONFLIKT');

    // Daten für den Bestätigen-Endpunkt zusammenbauen
    const body = {
      eintraege: ausgewaehlteEintraege.map(eintrag => ({
        ...eintrag.original,
        ausgewaehlt: true
      })),

      // KONFLIKT darf nur überschrieben werden, wenn der User ihn angehakt hat
      konflikteUeberschreiben: hatKonflikt
    };

    // Bestätigen-Endpunkt im Backend aufrufen, hier wird gespeichert
    this.http.post<any>('http://localhost:8080/api/notenspiegel/bestaetigen', body, {
      headers: this.authHeaders()
    }).subscribe({
      next: (antwort) => {
        // Erfolgsmeldung vom Backend anzeigen, zum Beispiel 14 Leistungen importiert
        this.erfolgsNachricht = antwort.nachricht ?? `${antwort.gespeichert ?? this.anzahlAusgewaehlt} Leistungen importiert`;
        this.laedt = false;

        // Übersichtsseite sagen, dass sie neu laden soll
        this.importiert.emit();

        // Dialog nach kurzer Zeit automatisch schließen
        setTimeout(() => {
          this.schliessen();
        }, 1200);
      },
      error: (fehler) => {
        // Fehlermeldung vom Backend anzeigen oder eigene Meldung nehmen
        this.fehler = fehler.error?.nachricht ?? fehler.error?.message ?? 'Die Noten konnten nicht gespeichert werden.';
        this.laedt = false;
      }
    });
  }

  // Eintrag vom Backend in einen Eintrag für unsere Tabelle umwandeln
  private eintragUmwandeln(eintrag: any): VorschauEintrag {
    const status = eintrag.status ?? 'NEU';

    return {
      // Modulname und Note stehen direkt im Eintrag vom Backend
      modulname: eintrag.modulname ?? 'Unbekanntes Modul',
      note: eintrag.note ?? null,
      status: status,

      // NEU und KONFLIKT sind am Anfang angehakt
      ausgewaehlt: status === 'NEU' || status === 'KONFLIKT',

      original: eintrag
    };
  }

  // Token für das Backend in den Header packen
  private authHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    // Kein Token vorhanden
    if (!token) {
      return new HttpHeaders();
    }

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }
}
