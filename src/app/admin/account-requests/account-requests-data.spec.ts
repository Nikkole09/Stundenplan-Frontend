import { TestBed } from '@angular/core/testing';
import { AccountRequestsData } from './account-requests-data';

describe('AccountRequestsData', () => {
  let service: AccountRequestsData;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AccountRequestsData);
  });


  // 1. Prüfen, ob der Service und die Beispieldaten vorhanden sind

  it('sollte den Datenservice erstellen', () => {
    expect(service).toBeTruthy();
  });

  it('sollte am Anfang fünf Anfragen enthalten', () => {
    expect(service.anfragen().length).toBe(5);
  });

  it('sollte drei offene Anfragen enthalten', () => {
    expect(service.anzahlOffeneAnfragen()).toBe(3);
  });

  it('sollte eine bestätigte Anfrage enthalten', () => {
    expect(service.anzahlBestaetigteAnfragen()).toBe(1);
  });

  it('sollte eine abgelehnte Anfrage enthalten', () => {
    expect(service.anzahlAbgelehnteAnfragen()).toBe(1);
  });


  // 2. Prüfen, ob offene Anfragen bearbeitet werden können

  it('sollte eine offene Anfrage bestätigen', () => {
    service.anfrageBestaetigen(1);

    const anfrage = service.anfragen().find(
      eintrag => eintrag.id === 1
    );

    expect(anfrage?.status).toBe('Bestätigt');
  });

  it('sollte eine offene Anfrage ablehnen', () => {
    service.anfrageAblehnen(2);

    const anfrage = service.anfragen().find(
      eintrag => eintrag.id === 2
    );

    expect(anfrage?.status).toBe('Abgelehnt');
  });


  // 3. Die Anzahl der Anfragen muss sich danach aktualisieren

  it('sollte die Anzahl nach einer Bestätigung aktualisieren', () => {
    service.anfrageBestaetigen(1);

    expect(service.anzahlOffeneAnfragen()).toBe(2);
    expect(service.anzahlBestaetigteAnfragen()).toBe(2);
    expect(service.anzahlAbgelehnteAnfragen()).toBe(1);
  });

  it('sollte die Anzahl nach einer Ablehnung aktualisieren', () => {
    service.anfrageAblehnen(2);

    expect(service.anzahlOffeneAnfragen()).toBe(2);
    expect(service.anzahlBestaetigteAnfragen()).toBe(1);
    expect(service.anzahlAbgelehnteAnfragen()).toBe(2);
  });

  it('sollte nach dem Bearbeiten aller Anfragen keine offenen Anfragen mehr haben', () => {
    service.anfrageBestaetigen(1);
    service.anfrageAblehnen(2);
    service.anfrageBestaetigen(3);

    expect(service.anzahlOffeneAnfragen()).toBe(0);
    expect(service.anzahlBestaetigteAnfragen()).toBe(3);
    expect(service.anzahlAbgelehnteAnfragen()).toBe(2);
  });


  // 4. Bereits bearbeitete Anfragen dürfen sich nicht mehr ändern

  it('sollte eine bestätigte Anfrage nicht nachträglich ablehnen', () => {
    service.anfrageAblehnen(4);

    const anfrage = service.anfragen().find(
      eintrag => eintrag.id === 4
    );

    expect(anfrage?.status).toBe('Bestätigt');
  });

  it('sollte eine abgelehnte Anfrage nicht nachträglich bestätigen', () => {
    service.anfrageBestaetigen(5);

    const anfrage = service.anfragen().find(
      eintrag => eintrag.id === 5
    );

    expect(anfrage?.status).toBe('Abgelehnt');
  });

  it('sollte eine Anfrage nicht mehrfach bestätigen können', () => {
    service.anfrageBestaetigen(1);
    service.anfrageBestaetigen(1);

    expect(service.anzahlOffeneAnfragen()).toBe(2);
    expect(service.anzahlBestaetigteAnfragen()).toBe(2);
  });


  // 5. Auch bei einer unbekannten ID sollen die Daten gleich bleiben

  it('sollte bei einer unbekannten ID keine Anfrage verändern', () => {
    const vorher = service.anfragen();

    service.anfrageBestaetigen(999);
    service.anfrageAblehnen(999);

    expect(service.anfragen()).toEqual(vorher);
  });


  // 6. Bearbeitete Anfragen sollen im Posteingang erhalten bleiben

  it('sollte beim Bearbeiten keine Anfragen entfernen', () => {
    service.anfrageBestaetigen(1);
    service.anfrageAblehnen(2);

    expect(service.anfragen().length).toBe(5);
  });
});