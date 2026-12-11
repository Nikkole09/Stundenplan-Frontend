import { Injectable, computed, signal } from '@angular/core';

// Mögliche Status einer Professorenkonto-Anfrage
export type AnfrageStatus = 'Offen' | 'Bestätigt' | 'Abgelehnt';

// Aufbau einer Professorenkonto-Anfrage
export interface ProfessorenkontoAnfrage {
  id: number;
  email: string;
  datum: string;
  status: AnfrageStatus;
}

@Injectable({
  providedIn: 'root'
})
export class AccountRequestsData {

  // Beispieldaten für den Posteingang (werden später durch echte Daten aus dem Backend ersetzt)
  private readonly anfragenDaten = signal<ProfessorenkontoAnfrage[]>([
    {
      id: 1,
      email: 'anna.weber@htw-berlin.de',
      datum: '2026-12-11',
      status: 'Offen'
    },
    {
      id: 2,
      email: 'maria.schmidt@htw-berlin.de',
      datum: '2026-12-10',
      status: 'Offen'
    },
    {
      id: 3,
      email: 'julia.mueller@htw-berlin.de',
      datum: '2026-12-09',
      status: 'Offen'
    },
    {
      id: 4,
      email: 'sandra.fischer@htw-berlin.de',
      datum: '2026-12-08',
      status: 'Bestätigt'
    },
    {
      id: 5,
      email: 'lena.wagner@htw-berlin.de',
      datum: '2026-12-07',
      status: 'Abgelehnt'
    }
  ]);

  // Anfragen für andere Komponenten bereitstellen. Änderungen erfolgen ausschließlich über diesen Service.
  readonly anfragen = this.anfragenDaten.asReadonly();

  // Anzahl der Anfragen nach Status berechnen
  readonly anzahlOffeneAnfragen = computed(() =>
    this.anfragen().filter(anfrage =>
      anfrage.status === 'Offen'
    ).length
  );

  readonly anzahlBestaetigteAnfragen = computed(() =>
    this.anfragen().filter(anfrage =>
      anfrage.status === 'Bestätigt'
    ).length
  );

  readonly anzahlAbgelehnteAnfragen = computed(() =>
    this.anfragen().filter(anfrage =>
      anfrage.status === 'Abgelehnt'
    ).length
  );

  // Status einer offenen Anfrage ändern. Bereits bearbeitete Anfragen können nicht erneut bearbeitet werden.
  private statusAktualisieren(
    id: number,
    neuerStatus: 'Bestätigt' | 'Abgelehnt'
  ): void {
    this.anfragenDaten.update(anfragen =>
      anfragen.map(anfrage =>
        anfrage.id === id && anfrage.status === 'Offen'
          ? { ...anfrage, status: neuerStatus }
          : anfrage
      )
    );
  }

  // Professorenkonto-Anfrage bestätigen
  anfrageBestaetigen(id: number): void {
    this.statusAktualisieren(id, 'Bestätigt');
  }

  // Professorenkonto-Anfrage ablehnen
  anfrageAblehnen(id: number): void {
    this.statusAktualisieren(id, 'Abgelehnt');
  }
}