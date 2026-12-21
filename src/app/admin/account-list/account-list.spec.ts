import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { AccountList } from './account-list';
import { AccountListData } from './account-list-data';

describe('AccountList', () => {

    let component: AccountList;
  let fixture: ComponentFixture<AccountList>;
  let service: AccountListData;
  let httpTesting: HttpTestingController;

  const apiUrl = 'http://localhost:8080/api/admin/accounts';

  // Simulierte Backend-Antwort für die Kontenlisten
  const testKonten = [
    {
      id: 1,
      name: 'Dr. Anna Weber',
      email: 'anna.weber@htw-berlin.de',
      rolle: 'ROLE_PROF'
    },
    {
      id: 2,
      name: 'Prof. Julia Müller',
      email: 'julia.mueller@htw-berlin.de',
      rolle: 'ROLE_PROF'
    },
    {
      id: 3,
      name: 'Maria Schmidt',
      email: 'maria.schmidt@htw-berlin.de',
      rolle: 'ROLE_PROF'
    },
    {
      id: 4,
      name: 'Lisa Wagner',
      email: 'lisa.wagner@student.htw-berlin.de',
      rolle: 'ROLE_STUDENT'
    },
    {
      id: 5,
      name: 'Laura Becker',
      email: 'laura.becker@student.htw-berlin.de',
      rolle: 'ROLE_STUDENT'
    },
    {
      id: 6,
      name: 'Sophie Hoffmann',
      email: 'sophie.hoffmann@student.htw-berlin.de',
      rolle: 'ROLE_STUDENT'
    }
  ];

  // Erstellt vor jedem Test eine neue Testumgebung
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccountList],
      providers: [
        AccountListData,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AccountList);
    component = fixture.componentInstance;
    service = TestBed.inject(AccountListData);
    httpTesting = TestBed.inject(HttpTestingController);

    // Simuliert das erfolgreiche Laden der Benutzerkonten
    service.kontenLaden();
    httpTesting.expectOne(apiUrl).flush(testKonten);

    await fixture.whenStable();
  });

  // Prüft, ob alle HTTP-Anfragen beantwortet wurden
  afterEach(() => {
    httpTesting.verify();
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

    // 3. Benutzerkonto löschen

  it('sollte alle Löschbuttons deaktivieren', () => {
    const buttons: NodeListOf<HTMLButtonElement> =
      fixture.nativeElement.querySelectorAll('.delete-button');

    expect(buttons.length).toBe(3);

    buttons.forEach(button => {
      expect(button.disabled).toBe(true);
    });
  });

  it('sollte keine Benutzerkonten löschen', () => {
    const konto = component.kontenNachTyp()[0];

    component.loeschenAnfragen(konto);

    expect(service.konten().length).toBe(6);
    expect(component.kontoZumLoeschen()).toBeNull();
    expect(component.erfolgsmeldung()).toBe('');
  });


  // 4. Passwort zurücksetzen

  it('sollte alle Passwortbuttons deaktivieren', () => {
    const buttons: NodeListOf<HTMLButtonElement> =
      fixture.nativeElement.querySelectorAll('.password-button');

    expect(buttons.length).toBe(3);

    buttons.forEach(button => {
      expect(button.disabled).toBe(true);
    });
  });

  it('sollte kein Beispielpasswort mehr erzeugen', () => {
    const konto = component.kontenNachTyp()[0];

    component.passwortZuruecksetzen(konto);

    expect(component.neuesPasswort()).toBe('');
    expect(component.kontoMitNeuemPasswort()).toBeNull();
    expect(component.erfolgsmeldung()).toBe('');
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
      service.kontenLaden();
      httpTesting.expectOne(apiUrl).flush([]);

    await fixture.whenStable();

    const hinweis = fixture.nativeElement.querySelector(
      '.empty-state'
    );

    expect(hinweis.textContent)
      .toContain('Keine Benutzerkonten vorhanden');
  });

    // 6. Ladezustand und Fehlerbehandlung

  it('sollte während des Ladens einen Hinweis anzeigen', async () => {
    service.kontenLaden();

    await fixture.whenStable();

    const hinweis = fixture.nativeElement.querySelector('.empty-state');

    expect(hinweis.textContent)
      .toContain('Benutzerkonten werden geladen');

    httpTesting.expectOne(apiUrl).flush(testKonten);
  });

  it('sollte bei einem Ladefehler eine Fehlermeldung anzeigen', async () => {
    service.kontenLaden();

    httpTesting.expectOne(apiUrl).flush('Serverfehler', {
      status: 500,
      statusText: 'Internal Server Error'
    });

    await fixture.whenStable();

    const hinweis = fixture.nativeElement.querySelector('[role="alert"]');

    expect(hinweis.textContent)
      .toContain('Die Benutzerkonten konnten nicht geladen werden');
  });

  it('sollte während des Ladens das Suchfeld deaktivieren', async () => {
    service.kontenLaden();

    await fixture.whenStable();

    const suchfeld: HTMLInputElement =
      fixture.nativeElement.querySelector('#account-search');

    expect(suchfeld.disabled).toBe(true);

    httpTesting.expectOne(apiUrl).flush(testKonten);

    await fixture.whenStable();

    expect(suchfeld.disabled).toBe(false);
  });

  it('sollte nach einem Fehler erneut laden können', async () => {
    service.kontenLaden();

    httpTesting.expectOne(apiUrl).flush('Serverfehler', {
      status: 500,
      statusText: 'Internal Server Error'
    });

    await fixture.whenStable();

    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('[role="alert"] button');

    button.click();

    httpTesting.expectOne(apiUrl).flush(testKonten);

    await fixture.whenStable();

    expect(component.gesamtanzahl()).toBe(3);
    expect(component.fehler()).toBe('');
    expect(fixture.nativeElement.querySelector('[role="alert"]'))
      .toBeNull();
  });

});