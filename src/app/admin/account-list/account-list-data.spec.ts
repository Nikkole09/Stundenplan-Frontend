import { TestBed } from '@angular/core/testing';
import { AccountListData } from './account-list-data';

describe('AccountListData', () => {

  let service: AccountListData;

  // Vor jedem Test einen neuen Datenservice erstellen
  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AccountListData);
  });

  // ==============================
  // 1. Initialisierung
  // ==============================

  it('sollte den Datenservice erstellen', () => {
    expect(service).toBeTruthy();
  });

  it('sollte sechs Benutzerkonten enthalten', () => {
    expect(service.konten().length).toBe(6);
  });

  it('sollte drei Professorenkonten enthalten', () => {
    expect(service.anzahlProfessoren()).toBe(3);
  });

  it('sollte drei Studierendenkonten enthalten', () => {
    expect(service.anzahlStudierende()).toBe(3);
  });

  // ==============================
  // 2. Professorenkonten löschen
  // ==============================

  it('sollte ein Professorenkonto löschen', () => {
    service.kontoLoeschen(1);

    const konto = service.konten().find(
      konto => konto.id === 1
    );

    expect(konto).toBeUndefined();
    expect(service.konten().length).toBe(5);
  });

  it('sollte die Professorenanzahl nach dem Löschen aktualisieren', () => {
    service.kontoLoeschen(1);

    expect(service.anzahlProfessoren()).toBe(2);
  });

  // ==============================
  // 3. Studierendenkonten löschen
  // ==============================

  it('sollte ein Studierendenkonto löschen', () => {
    service.kontoLoeschen(4);

    const konto = service.konten().find(
      konto => konto.id === 4
    );

    expect(konto).toBeUndefined();
    expect(service.konten().length).toBe(5);
  });

  it('sollte die Studierendenanzahl nach dem Löschen aktualisieren', () => {
    service.kontoLoeschen(4);

    expect(service.anzahlStudierende()).toBe(2);
  });

  // ==============================
  // 4. Sonderfälle
  // ==============================

  it('sollte die Anzahl des anderen Kontotyps nicht verändern', () => {
    service.kontoLoeschen(1);

    expect(service.anzahlStudierende()).toBe(3);

    service.kontoLoeschen(4);

    expect(service.anzahlProfessoren()).toBe(2);
  });

  it('sollte bei einer unbekannten ID kein Konto löschen', () => {
    service.kontoLoeschen(999);

    expect(service.konten().length).toBe(6);
    expect(service.anzahlProfessoren()).toBe(3);
    expect(service.anzahlStudierende()).toBe(3);
  });

  it('sollte das Löschen aller Professorenkonten ermöglichen', () => {
    service.kontoLoeschen(1);
    service.kontoLoeschen(2);
    service.kontoLoeschen(3);

    expect(service.anzahlProfessoren()).toBe(0);
    expect(service.anzahlStudierende()).toBe(3);
    expect(service.konten().length).toBe(3);
  });

});