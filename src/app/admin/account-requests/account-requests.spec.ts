import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AccountRequests } from './account-requests';

describe('AccountRequests', () => {
  let component: AccountRequests;
  let fixture: ComponentFixture<AccountRequests>;
  let dialog: HTMLDialogElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccountRequests]
    }).compileComponents();

    fixture = TestBed.createComponent(AccountRequests);
    component = fixture.componentInstance;

    await fixture.whenStable();

    dialog = fixture.nativeElement.querySelector('dialog');

    // Den Dialog für die Testumgebung nachbilden.
    dialog.showModal = vi.fn(() => {
      dialog.setAttribute('open', '');
    });

    dialog.close = vi.fn(() => {
      dialog.removeAttribute('open');
    });
  });


  // 1. Prüfen, ob der Posteingang richtig angezeigt wird

  it('sollte die Komponente erstellen', () => {
    expect(component).toBeTruthy();
  });

  it('sollte die richtige Überschrift anzeigen', () => {
    const ueberschrift = fixture.nativeElement.querySelector('h1');

    expect(ueberschrift.textContent.trim())
      .toBe('Professorenkonto-Anfragen');
  });

  it('sollte am Anfang alle fünf Anfragen anzeigen', () => {
    expect(component.gefilterteAnfragen().length).toBe(5);
  });

  it('sollte standardmäßig den Filter Alle auswählen', () => {
    expect(component.aktiverFilter()).toBe('Alle');
  });

  it('sollte die richtige Anzahl pro Status anzeigen', () => {
    expect(component.anzahlOffeneAnfragen()).toBe(3);
    expect(component.anzahlBestaetigteAnfragen()).toBe(1);
    expect(component.anzahlAbgelehnteAnfragen()).toBe(1);
  });


  // 2. Die verschiedenen Filter ausprobieren

  it('sollte nur offene Anfragen anzeigen', () => {
    component.filterWechseln('Offen');

    expect(component.gefilterteAnfragen().length).toBe(3);

    expect(component.gefilterteAnfragen().every(
      anfrage => anfrage.status === 'Offen'
    )).toBe(true);
  });

  it('sollte nur bestätigte Anfragen anzeigen', () => {
    component.filterWechseln('Bestätigt');

    expect(component.gefilterteAnfragen().length).toBe(1);
    expect(component.gefilterteAnfragen()[0].status)
      .toBe('Bestätigt');
  });

  it('sollte nur abgelehnte Anfragen anzeigen', () => {
    component.filterWechseln('Abgelehnt');

    expect(component.gefilterteAnfragen().length).toBe(1);
    expect(component.gefilterteAnfragen()[0].status)
      .toBe('Abgelehnt');
  });

  it('sollte wieder alle Anfragen anzeigen können', () => {
    component.filterWechseln('Offen');
    component.filterWechseln('Alle');

    expect(component.gefilterteAnfragen().length).toBe(5);
  });

  it('sollte den Filter über einen Button wechseln können', async () => {
    const buttons = fixture.nativeElement.querySelectorAll(
      '.request-filters button'
    );

    buttons[1].click();

    await fixture.whenStable();

    expect(component.aktiverFilter()).toBe('Offen');

    expect(fixture.nativeElement.querySelectorAll(
      '.request-item'
    ).length).toBe(3);
  });


  // 3. Datum und Aktionsbuttons überprüfen

  it('sollte das Datum im deutschen Format anzeigen', () => {
    expect(component.datumFormatieren('2026-12-11'))
      .toBe('11.12.2026');
  });

  it('sollte nur bei offenen Anfragen Aktionsbuttons anzeigen', () => {
    const aktionsbereiche = fixture.nativeElement.querySelectorAll(
      '.request-actions'
    );

    expect(aktionsbereiche.length).toBe(3);
  });


  // 4. Die Sicherheitsabfrage öffnen und abbrechen

  it('sollte vor dem Bestätigen den Dialog öffnen', () => {
    const anfrage = component.anfragen()[0];

    component.aktionAnfragen(anfrage, 'Bestätigt');

    expect(dialog.hasAttribute('open')).toBe(true);
    expect(component.ausgewaehlteAnfrage()).toEqual(anfrage);
    expect(component.ausgewaehlteAktion()).toBe('Bestätigt');
  });

  it('sollte vor dem Ablehnen den Dialog öffnen', () => {
    const anfrage = component.anfragen()[0];

    component.aktionAnfragen(anfrage, 'Abgelehnt');

    expect(dialog.hasAttribute('open')).toBe(true);
    expect(component.ausgewaehlteAktion()).toBe('Abgelehnt');
  });

  it('sollte beim Öffnen des Dialogs den Status noch nicht ändern', () => {
    component.aktionAnfragen(
      component.anfragen()[0],
      'Bestätigt'
    );

    expect(component.anfragen()[0].status).toBe('Offen');
  });

  it('sollte beim Abbrechen die Anfrage unverändert lassen', () => {
    component.aktionAnfragen(
      component.anfragen()[0],
      'Bestätigt'
    );

    component.aktionAbbrechen();

    expect(component.anfragen()[0].status).toBe('Offen');
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(component.ausgewaehlteAnfrage()).toBeNull();
    expect(component.ausgewaehlteAktion()).toBeNull();
  });

  it('sollte bei einer bereits bearbeiteten Anfrage keinen Dialog öffnen', () => {
    component.aktionAnfragen(
      component.anfragen()[3],
      'Abgelehnt'
    );

    expect(dialog.hasAttribute('open')).toBe(false);
    expect(component.ausgewaehlteAnfrage()).toBeNull();
  });


  // 5. Anfragen bestätigen und ablehnen

  it('sollte eine Anfrage nach der Sicherheitsabfrage bestätigen', () => {
    component.aktionAnfragen(
      component.anfragen()[0],
      'Bestätigt'
    );

    component.aktionBestaetigen();

    expect(component.anfragen()[0].status).toBe('Bestätigt');
    expect(component.anzahlOffeneAnfragen()).toBe(2);
    expect(component.anzahlBestaetigteAnfragen()).toBe(2);
    expect(dialog.hasAttribute('open')).toBe(false);
  });

  it('sollte eine Anfrage nach der Sicherheitsabfrage ablehnen', () => {
    component.aktionAnfragen(
      component.anfragen()[0],
      'Abgelehnt'
    );

    component.aktionBestaetigen();

    expect(component.anfragen()[0].status).toBe('Abgelehnt');
    expect(component.anzahlOffeneAnfragen()).toBe(2);
    expect(component.anzahlAbgelehnteAnfragen()).toBe(2);
    expect(dialog.hasAttribute('open')).toBe(false);
  });

  it('sollte nach einer Bestätigung eine Erfolgsmeldung anzeigen', async () => {
    component.aktionAnfragen(
      component.anfragen()[0],
      'Bestätigt'
    );

    component.aktionBestaetigen();

    await fixture.whenStable();

    const meldung = fixture.nativeElement.querySelector(
      '.success-message'
    );

    expect(meldung.textContent).toContain('wurde bestätigt');
  });

  it('sollte nach einer Ablehnung eine Erfolgsmeldung anzeigen', async () => {
    component.aktionAnfragen(
      component.anfragen()[0],
      'Abgelehnt'
    );

    component.aktionBestaetigen();

    await fixture.whenStable();

    const meldung = fixture.nativeElement.querySelector(
      '.success-message'
    );

    expect(meldung.textContent).toContain('wurde abgelehnt');
  });

  it('sollte ohne ausgewählte Anfrage nichts verändern', () => {
    component.aktionBestaetigen();

    expect(component.anzahlOffeneAnfragen()).toBe(3);
    expect(component.erfolgsmeldung()).toBe('');
  });

  it('sollte nach der Bearbeitung die Aktionsbuttons entfernen', async () => {
    component.aktionAnfragen(
      component.anfragen()[0],
      'Bestätigt'
    );

    component.aktionBestaetigen();

    await fixture.whenStable();

    const aktionsbereiche = fixture.nativeElement.querySelectorAll(
      '.request-actions'
    );

    expect(aktionsbereiche.length).toBe(2);
  });


  // 6. Prüfen, was passiert, wenn alle Anfragen bearbeitet wurden

  it('sollte keine offenen Anfragen mehr anzeigen', async () => {
    const offeneAnfragen = component.anfragen().filter(
      anfrage => anfrage.status === 'Offen'
    );

    for (const anfrage of offeneAnfragen) {
      component.aktionAnfragen(anfrage, 'Bestätigt');
      component.aktionBestaetigen();
    }

    component.filterWechseln('Offen');

    await fixture.whenStable();

    expect(component.anzahlOffeneAnfragen()).toBe(0);
    expect(component.gefilterteAnfragen().length).toBe(0);

    const hinweis = fixture.nativeElement.querySelector(
      '.empty-state'
    );

    expect(hinweis.textContent)
      .toContain('Keine offenen Anfragen');
  });

  it('sollte über den Hinweis wieder alle Anfragen anzeigen können', async () => {
    const offeneAnfragen = component.anfragen().filter(
      anfrage => anfrage.status === 'Offen'
    );

    for (const anfrage of offeneAnfragen) {
      component.aktionAnfragen(anfrage, 'Bestätigt');
      component.aktionBestaetigen();
    }

    component.filterWechseln('Offen');

    await fixture.whenStable();

    const button = fixture.nativeElement.querySelector(
      '.empty-state button'
    );

    button.click();

    await fixture.whenStable();

    expect(component.aktiverFilter()).toBe('Alle');
    expect(component.gefilterteAnfragen().length).toBe(5);
  });
});