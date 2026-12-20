import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { AccountListData } from './account-list-data';

describe('AccountListData', () => {

  let service: AccountListData;
  let httpTesting: HttpTestingController;

  const apiUrl = 'http://localhost:8080/api/admin/accounts';

  // Simulierte Antwort des Backends für unsere Tests
  const testKonten = [
    {
      id: 1,
      name: 'Anna Weber',
      email: 'anna.weber@htw-berlin.de',
      rolle: 'ROLE_PROF'
    },
    {
      id: 2,
      name: 'Julia Müller',
      email: 'julia.mueller@htw-berlin.de',
      rolle: 'ROLE_PROF'
    },
    {
      id: 3,
      name: 'Lisa Wagner',
      email: 'lisa.wagner@student.htw-berlin.de',
      rolle: 'ROLE_STUDENT'
    }
  ];

  // Erstellt vor jedem Test einen neuen Datenservice
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AccountListData,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(AccountListData);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  // Prüft nach jedem Test, ob alle HTTP-Anfragen beantwortet wurden
  afterEach(() => {
    httpTesting.verify();
  });


  // 1. Initialisierung

  it('sollte den Datenservice erstellen', () => {
    expect(service).toBeTruthy();
  });

  it('sollte anfangs keine Benutzerkonten enthalten', () => {
    expect(service.konten()).toEqual([]);
    expect(service.anzahlProfessoren()).toBe(0);
    expect(service.anzahlStudierende()).toBe(0);
  });

  it('sollte anfangs weder laden noch einen Fehler anzeigen', () => {
    expect(service.laedt()).toBe(false);
    expect(service.fehler()).toBe('');
  });


  // 2. Benutzerkonten aus dem Backend laden

  it('sollte die Benutzerkonten per GET abrufen', () => {
    service.kontenLaden();

    const request = httpTesting.expectOne(apiUrl);

    expect(request.request.method).toBe('GET');

    request.flush(testKonten);

    expect(service.konten().length).toBe(3);
  });

  it('sollte ID, Name und E-Mail korrekt übernehmen', () => {
    service.kontenLaden();

    httpTesting.expectOne(apiUrl).flush(testKonten);

    expect(service.konten()[0]).toEqual({
      id: 1,
      name: 'Anna Weber',
      email: 'anna.weber@htw-berlin.de',
      typ: 'professor'
    });
  });

  it('sollte die Backend-Rollen korrekt umwandeln', () => {
    service.kontenLaden();

    httpTesting.expectOne(apiUrl).flush(testKonten);

    expect(service.konten()[0].typ).toBe('professor');
    expect(service.konten()[1].typ).toBe('professor');
    expect(service.konten()[2].typ).toBe('studierende');
  });


  // 3. Anzahl der Benutzerkonten

  it('sollte die Professorenkonten korrekt zählen', () => {
    service.kontenLaden();

    httpTesting.expectOne(apiUrl).flush(testKonten);

    expect(service.anzahlProfessoren()).toBe(2);
  });

  it('sollte die Studierendenkonten korrekt zählen', () => {
    service.kontenLaden();

    httpTesting.expectOne(apiUrl).flush(testKonten);

    expect(service.anzahlStudierende()).toBe(1);
  });

  it('sollte eine leere Backend-Antwort korrekt verarbeiten', () => {
    service.kontenLaden();

    httpTesting.expectOne(apiUrl).flush([]);

    expect(service.konten()).toEqual([]);
    expect(service.anzahlProfessoren()).toBe(0);
    expect(service.anzahlStudierende()).toBe(0);
    expect(service.fehler()).toBe('');
    expect(service.laedt()).toBe(false);
  });

  it('sollte Konten beim erneuten Laden ersetzen', () => {
    service.kontenLaden();
    httpTesting.expectOne(apiUrl).flush(testKonten);

    service.kontenLaden();
    httpTesting.expectOne(apiUrl).flush([testKonten[2]]);

    expect(service.konten().length).toBe(1);
    expect(service.anzahlProfessoren()).toBe(0);
    expect(service.anzahlStudierende()).toBe(1);
  });


  // 4. Ladezustand

  it('sollte den Ladezustand während der Anfrage aktivieren', () => {
    service.kontenLaden();

    expect(service.laedt()).toBe(true);

    httpTesting.expectOne(apiUrl).flush(testKonten);

    expect(service.laedt()).toBe(false);
  });

  it('sollte mehrere gleichzeitige Anfragen verhindern', () => {
    service.kontenLaden();
    service.kontenLaden();

    // Es darf nur eine HTTP-Anfrage vorhanden sein
    const request = httpTesting.expectOne(apiUrl);

    request.flush(testKonten);

    expect(service.konten().length).toBe(3);
  });


  // 5. Fehlerbehandlung

  it('sollte bei einem Backend-Fehler eine Fehlermeldung anzeigen', () => {
    service.kontenLaden();

    httpTesting.expectOne(apiUrl).flush(
      'Serverfehler',
      {
        status: 500,
        statusText: 'Internal Server Error'
      }
    );

    expect(service.fehler()).toBe(
      'Die Benutzerkonten konnten nicht geladen werden. Bitte versuche es erneut.'
    );

    expect(service.laedt()).toBe(false);
    expect(service.konten()).toEqual([]);
  });

  it('sollte einen fehlenden Admin-Zugriff als Fehler behandeln', () => {
    service.kontenLaden();

    httpTesting.expectOne(apiUrl).flush(
      'Zugriff verweigert',
      {
        status: 403,
        statusText: 'Forbidden'
      }
    );

    expect(service.fehler()).not.toBe('');
    expect(service.laedt()).toBe(false);
    expect(service.konten()).toEqual([]);
  });

  it('sollte nach einem Fehler erneut laden können', () => {
    service.kontenLaden();

    httpTesting.expectOne(apiUrl).flush(
      'Serverfehler',
      {
        status: 500,
        statusText: 'Internal Server Error'
      }
    );

    expect(service.fehler()).not.toBe('');

    service.kontenLaden();

    expect(service.fehler()).toBe('');
    expect(service.laedt()).toBe(true);

    httpTesting.expectOne(apiUrl).flush(testKonten);

    expect(service.konten().length).toBe(3);
    expect(service.fehler()).toBe('');
    expect(service.laedt()).toBe(false);
  });

  it('sollte alte Kontodaten bei einem Ladefehler entfernen', () => {
    service.kontenLaden();
    httpTesting.expectOne(apiUrl).flush(testKonten);

    service.kontenLaden();

    httpTesting.expectOne(apiUrl).flush(
      'Serverfehler',
      {
        status: 500,
        statusText: 'Internal Server Error'
      }
    );

    expect(service.konten()).toEqual([]);
    expect(service.anzahlProfessoren()).toBe(0);
    expect(service.anzahlStudierende()).toBe(0);
    expect(service.fehler()).not.toBe('');
  });

});