import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import {
  AccountCreateData,
  ProfessorCreateRequest,
  ProfessorCreateResponse
} from './account-create-data';

/**
 * Funktion:
 * Überprüft die Kommunikation mit dem Backend
 * bei der Erstellung von Professorenkonten.
 *
 * @author Nicole Eisner
 */

describe('AccountCreateData', () => {

  let service: AccountCreateData;
  let httpTesting: HttpTestingController;

  const apiUrl = 'http://localhost:8080/api/admin/professors';

  // Testdaten für die Kontoerstellung
  const testDaten: ProfessorCreateRequest = {
    name: 'Test Professor',
    email: 'test@htw-berlin.de'
  };

  // Simulierte Antwort des Backends
  const testAntwort: ProfessorCreateResponse = {
    id: 1,
    initialPassword: 'TestPasswort123!'
  };

  // Erstellt vor jedem Test einen neuen Service
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AccountCreateData,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(AccountCreateData);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  // Prüft, ob alle HTTP-Anfragen bearbeitet wurden
  afterEach(() => {
    httpTesting.verify();
  });


  // 1. Service erstellen

  it('sollte den Datenservice erstellen', () => {
    expect(service).toBeTruthy();
  });


  // 2. Professorenkonto erstellen

  it('sollte die Kontodaten per POST an das Backend senden', () => {
    service.professorenkontoErstellen(testDaten).subscribe();

    const request = httpTesting.expectOne(apiUrl);

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(testDaten);

    request.flush(testAntwort, {
      status: 201,
      statusText: 'Created'
    });
  });


  // 3. Backend-Antwort übernehmen

  it('sollte die ID und das Initialpasswort zurückgeben', () => {
    let antwort: ProfessorCreateResponse | undefined;

    service.professorenkontoErstellen(testDaten).subscribe(
      daten => antwort = daten
    );

    httpTesting.expectOne(apiUrl).flush(testAntwort, {
      status: 201,
      statusText: 'Created'
    });

    expect(antwort).toEqual(testAntwort);
  });


  // 4. Backend-Fehler weitergeben

  it('sollte einen Backend-Fehler weitergeben', () => {
    let fehlerStatus: number | undefined;

    service.professorenkontoErstellen(testDaten).subscribe({
      error: fehler => {
        fehlerStatus = fehler.status;
      }
    });

    httpTesting.expectOne(apiUrl).flush(
      'E-Mail ist bereits registriert',
      {
        status: 409,
        statusText: 'Conflict'
      }
    );

    expect(fehlerStatus).toBe(409);
  });

});