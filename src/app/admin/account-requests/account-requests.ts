import { Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { AccountRequestsData } from './account-requests-data';
import type { AnfrageStatus, ProfessorenkontoAnfrage } from './account-requests-data';

@Component({
  selector: 'app-account-requests',
  imports: [],
  templateUrl: './account-requests.html',
  styleUrl: './account-requests.css'
})
export class AccountRequests {

  // Anfragen aus dem Datenservice holen
  private readonly accountRequestsData = inject(AccountRequestsData);

  readonly anfragen = this.accountRequestsData.anfragen;

  readonly anzahlOffeneAnfragen =
    this.accountRequestsData.anzahlOffeneAnfragen;

  readonly anzahlBestaetigteAnfragen =
    this.accountRequestsData.anzahlBestaetigteAnfragen;

  readonly anzahlAbgelehnteAnfragen =
    this.accountRequestsData.anzahlAbgelehnteAnfragen;


  // Anfragen nach Status filtern (am Anfang werden alle Anfragen angezeigt)
  aktiverFilter = signal<AnfrageStatus | 'Alle'>('Alle');

  gefilterteAnfragen = computed(() => {
    const filter = this.aktiverFilter();

    if (filter === 'Alle') {
      return this.anfragen();
    }

    return this.anfragen().filter(anfrage =>
      anfrage.status === filter
    );
  });

  filterWechseln(filter: AnfrageStatus | 'Alle'): void {
    this.aktiverFilter.set(filter);
  }


  // Datum lesbarer anzeigen (aus 2026-12-11 wird zum Beispiel 11.12.2026)
  datumFormatieren(datum: string): string {
    const [jahr, monat, tag] = datum.split('-');

    return `${tag}.${monat}.${jahr}`;
  }


  // Erfolgsmeldung
  erfolgsmeldung = signal('');


  // Sicherheitsabfrage (Wir merken uns, welche Anfrage gerade bearbeitet wird und ob sie bestätigt oder abgelehnt werden soll)
  ausgewaehlteAnfrage = signal<ProfessorenkontoAnfrage | null>(null);

  ausgewaehlteAktion = signal<'Bestätigt' | 'Abgelehnt' | null>(null);

  private readonly bestaetigungsDialog =
    viewChild.required<ElementRef<HTMLDialogElement>>('bestaetigungsDialog');

  private readonly hostElement: ElementRef<HTMLElement> =
    inject(ElementRef);


  // Der Status ändert sich erst nach der Sicherheitsabfrage
  aktionAnfragen(
    anfrage: ProfessorenkontoAnfrage,
    aktion: 'Bestätigt' | 'Abgelehnt'
  ): void {
    if (anfrage.status !== 'Offen') {
      return;
    }

    this.erfolgsmeldung.set('');
    this.ausgewaehlteAnfrage.set(anfrage);
    this.ausgewaehlteAktion.set(aktion);

    this.bestaetigungsDialog().nativeElement.showModal();
  }


  // Beim Abbrechen bleibt die Anfrage unverändert
  aktionAbbrechen(): void {
    this.bestaetigungsDialog().nativeElement.close();

    this.ausgewaehlteAnfrage.set(null);
    this.ausgewaehlteAktion.set(null);
  }


  // Anfrage bestätigen oder ablehnen
  aktionBestaetigen(): void {
    const anfrage = this.ausgewaehlteAnfrage();
    const aktion = this.ausgewaehlteAktion();

    if (!anfrage || !aktion) {
      return;
    }

    // Prüfen, ob die Anfrage noch offen ist
    const aktuelleAnfrage = this.anfragen().find(
      eintrag => eintrag.id === anfrage.id
    );

    if (aktuelleAnfrage?.status !== 'Offen') {
      this.aktionAbbrechen();
      return;
    }

    if (aktion === 'Bestätigt') {
      this.accountRequestsData.anfrageBestaetigen(anfrage.id);

      this.erfolgsmeldung.set(
        `Die Anfrage von ${anfrage.email} wurde bestätigt (Simulation).`
      );
    } else {
      this.accountRequestsData.anfrageAblehnen(anfrage.id);

      this.erfolgsmeldung.set(
        `Die Anfrage von ${anfrage.email} wurde abgelehnt (Simulation).`
      );
    }

    this.aktionAbbrechen();

    // Nach der Bearbeitung springt der Fokus zurück zu den Filtern
    this.hostElement.nativeElement
      .querySelector<HTMLButtonElement>('#filter-alle')
      ?.focus();
  }
}