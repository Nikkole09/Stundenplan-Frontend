import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AccountList } from './account-list';
import { AccountListData } from './account-list-data';

describe('AccountList', () => {

  let component: AccountList;
  let fixture: ComponentFixture<AccountList>;
  let service: AccountListData;
  let dialog: HTMLDialogElement;

  // Vor jedem Test eine neue Testumgebung erstellen
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccountList],
    }).compileComponents();

    fixture = TestBed.createComponent(AccountList);
    component = fixture.componentInstance;
    service = TestBed.inject(AccountListData);

    await fixture.whenStable();

    // Natives Dialogfenster aus dem HTML auswählen
    dialog = fixture.nativeElement.querySelector('dialog');

    // Browserfunktionen des Dialogfensters simulieren
    dialog.showModal = vi.fn(() => {
      dialog.setAttribute('open', '');
    });

    dialog.close = vi.fn(() => {
      dialog.removeAttribute('open');
    });
  });

  // ==============================
  // 1. Initialisierung
  // ==============================

  it('sollte die Komponente erstellen', () => {
    expect(component).toBeTruthy();
  });

  it('sollte standardmäßig Professorenkonten anzeigen', () => {
    expect(component.kontotyp()).toBe('professor');
    expect(component.ueberschrift()).toBe('Professor:innen');
  });

  it('sollte drei Professorenkonten anzeigen', () => {
    expect(component.gesamtanzahl()).toBe(3);

    expect(
      component.kontenNachTyp().every(
        konto => konto.typ === 'professor'
      )
    ).toBe(true);
  });

  it('sollte drei Studierendenkonten anzeigen', () => {
    fixture.componentRef.setInput('kontotyp', 'studierende');

    expect(component.gesamtanzahl()).toBe(3);

    expect(
      component.kontenNachTyp().every(
        konto => konto.typ === 'studierende'
      )
    ).toBe(true);
  });

  it('sollte die Überschrift für Studierende anpassen', () => {
    fixture.componentRef.setInput('kontotyp', 'studierende');

    expect(component.ueberschrift()).toBe('Studierende');
  });

  // ==============================
  // 2. Suchfunktion
  // ==============================

  it('sollte nach einem Namen suchen', () => {
    component.sucheAktualisieren('Anna');

    expect(component.trefferanzahl()).toBe(1);
    expect(component.gefilterteKonten()[0].name)
      .toBe('Dr. Anna Weber');
  });

  it('sollte nach einer E-Mail-Adresse suchen', () => {
    component.sucheAktualisieren('anna.weber@htw-berlin.de');

    expect(component.trefferanzahl()).toBe(1);
    expect(component.gefilterteKonten()[0].id).toBe(1);
  });

  it('sollte Groß- und Kleinschreibung ignorieren', () => {
    component.sucheAktualisieren('ANNA');

    expect(component.trefferanzahl()).toBe(1);
  });

  it('sollte zusätzliche Leerzeichen ignorieren', () => {
    component.sucheAktualisieren('  Anna  ');

    expect(component.trefferanzahl()).toBe(1);
  });

  it('sollte bei einer erfolglosen Suche keine Konten anzeigen', () => {
    component.sucheAktualisieren('xyz123');

    expect(component.trefferanzahl()).toBe(0);
    expect(component.gefilterteKonten()).toEqual([]);
  });

  it('sollte die Suche zurücksetzen', () => {
    component.sucheAktualisieren('Anna');
    component.sucheZuruecksetzen();

    expect(component.suchbegriff()).toBe('');
    expect(component.trefferanzahl()).toBe(3);
  });

  it('sollte nur innerhalb des ausgewählten Kontotyps suchen', () => {
    component.sucheAktualisieren('Lisa');

    expect(component.trefferanzahl()).toBe(0);

    fixture.componentRef.setInput('kontotyp', 'studierende');

    expect(component.trefferanzahl()).toBe(1);
    expect(component.gefilterteKonten()[0].name)
      .toBe('Lisa Wagner');
  });

  // ==============================
  // 3. Benutzerkonto löschen
  // ==============================

  it('sollte das Bestätigungs-Pop-up öffnen', () => {
    const konto = component.kontenNachTyp()[0];

    component.loeschenAnfragen(konto);

    expect(component.kontoZumLoeschen()).toEqual(konto);
    expect(dialog.showModal).toHaveBeenCalledTimes(1);
    expect(dialog.open).toBe(true);
  });

  it('sollte das Löschen abbrechen können', () => {
    const konto = component.kontenNachTyp()[0];

    component.loeschenAnfragen(konto);
    component.loeschenAbbrechen();

    expect(component.kontoZumLoeschen()).toBeNull();
    expect(component.gesamtanzahl()).toBe(3);
    expect(dialog.close).toHaveBeenCalledTimes(1);
    expect(dialog.open).toBe(false);
  });

  it('sollte ein Konto nach der Bestätigung löschen', () => {
    const konto = component.kontenNachTyp()[0];

    component.loeschenAnfragen(konto);
    component.loeschenBestaetigen();

    expect(component.gesamtanzahl()).toBe(2);

    expect(
      service.konten().some(
        vorhandenesKonto => vorhandenesKonto.id === konto.id
      )
    ).toBe(false);

    expect(component.kontoZumLoeschen()).toBeNull();
    expect(dialog.open).toBe(false);
  });

  it('sollte nach dem Löschen eine Erfolgsmeldung anzeigen', () => {
    const konto = component.kontenNachTyp()[0];

    component.loeschenAnfragen(konto);
    component.loeschenBestaetigen();

    expect(component.erfolgsmeldung())
      .toContain(konto.name);

    expect(component.erfolgsmeldung())
      .toContain('gelöscht');
  });

  it('sollte ohne ausgewähltes Konto nichts löschen', () => {
    component.loeschenBestaetigen();

    expect(service.konten().length).toBe(6);
    expect(component.gesamtanzahl()).toBe(3);
  });

  it('sollte nach dem Löschen das Suchfeld fokussieren', () => {
    const suchfeld: HTMLInputElement =
      fixture.nativeElement.querySelector('#account-search');

    const fokusSpy = vi.spyOn(suchfeld, 'focus');

    const konto = component.kontenNachTyp()[0];

    component.loeschenAnfragen(konto);
    component.loeschenBestaetigen();

    expect(fokusSpy).toHaveBeenCalled();
  });

  // ==============================
  // 4. Passwort zurücksetzen
  // ==============================

  it('sollte ein Beispielpasswort für Professoren anzeigen', () => {
    const konto = component.kontenNachTyp()[0];

    component.passwortZuruecksetzen(konto);

    expect(component.neuesPasswort()).toBe('DemoReset123!');
    expect(component.kontoMitNeuemPasswort()).toEqual(konto);
  });

  it('sollte ein Beispielpasswort für Studierende anzeigen', () => {
    fixture.componentRef.setInput('kontotyp', 'studierende');

    const konto = component.kontenNachTyp()[0];

    component.passwortZuruecksetzen(konto);

    expect(component.neuesPasswort()).toBe('DemoReset123!');
    expect(component.kontoMitNeuemPasswort()).toEqual(konto);
  });

  it('sollte das Beispielpasswort ausblenden', () => {
    const konto = component.kontenNachTyp()[0];

    component.passwortZuruecksetzen(konto);
    component.passwortAusblenden();

    expect(component.neuesPasswort()).toBe('');
    expect(component.kontoMitNeuemPasswort()).toBeNull();
  });

  it('sollte das Passwort beim Öffnen des Löschdialogs ausblenden', () => {
    const konto = component.kontenNachTyp()[0];

    component.passwortZuruecksetzen(konto);
    component.loeschenAnfragen(konto);

    expect(component.neuesPasswort()).toBe('');
    expect(component.kontoMitNeuemPasswort()).toBeNull();
  });

  // ==============================
  // 5. Darstellung im HTML
  // ==============================

  it('sollte drei Tabellenzeilen mit Benutzerkonten anzeigen', () => {
    const zeilen = fixture.nativeElement.querySelectorAll(
      '.accounts-table tbody tr'
    );

    expect(zeilen.length).toBe(3);
  });

  it('sollte bei einer erfolglosen Suche einen Hinweis anzeigen', async () => {
    component.sucheAktualisieren('xyz123');

    await fixture.whenStable();

    const hinweis = fixture.nativeElement.querySelector(
      '.empty-state'
    );

    expect(hinweis.textContent)
      .toContain('Keine Konten gefunden');
  });

  it('sollte bei einer leeren Kontenliste einen Hinweis anzeigen', async () => {
    service.kontoLoeschen(1);
    service.kontoLoeschen(2);
    service.kontoLoeschen(3);

    await fixture.whenStable();

    const hinweis = fixture.nativeElement.querySelector(
      '.empty-state'
    );

    expect(hinweis.textContent)
      .toContain('Keine Benutzerkonten vorhanden');
  });

});