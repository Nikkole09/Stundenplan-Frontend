import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { Modules } from './modules';
import { AdminModul } from '../../models/admin-modul.model';

describe('Modules', () => {

  let fixture: ComponentFixture<Modules>;
  let component: Modules;
  let httpMock: HttpTestingController;

  const apiUrl = 'http://localhost:8080/api/admin/modules';

 // Beispieldaten für die automatisierten Tests.
const testModule: AdminModul[] = [
  {
    id: 1,
    nummer: 'B11',
    name: 'Programmieren 1',
    semester: 1,
    modulTyp: 'P',
    ects: 6,
    studienordnungId: 1,
    studienordnungKennung: '08/24',
    angebotssemester: 'WINTERSEMESTER'
  },
  {
    id: 2,
    nummer: 'B15',
    name: 'Mathematik 1',
    semester: 1,
    modulTyp: 'P',
    ects: 5,
    studienordnungId: 1,
    studienordnungKennung: '08/24',
    angebotssemester: 'BEIDE'
  },
  {
    id: 3,
    nummer: 'B11',
    name: 'Programmieren Grundlagen',
    semester: 1,
    modulTyp: 'P',
    ects: 6,
    studienordnungId: 2,
    studienordnungKennung: '17/14',
    angebotssemester: 'SOMMERSEMESTER'
  }
];


  // ==================== Testvorbereitung ====================

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [Modules],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Modules);
    component = fixture.componentInstance;

    httpMock = TestBed.inject(HttpTestingController);

    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });


  // ==================== Hilfsfunktionen ====================

  function moduleLaden(): void {
    const request = httpMock.expectOne(apiUrl);

    expect(request.request.method).toBe('GET');

    request.flush(testModule);
    fixture.detectChanges();
  }

  function sucheEingeben(wert: string): void {

    const input = fixture.nativeElement.querySelector(
      '#modulsuche'
    ) as HTMLInputElement;

    input.value = wert;
    input.dispatchEvent(new Event('input', { bubbles: true }));

    fixture.detectChanges();
  }

  function stupoAuswaehlen(kennung: string): void {

    const dropdown = fixture.nativeElement.querySelector(
      '.stupo-dropdown'
    ) as HTMLDetailsElement;

    dropdown.open = true;

    const optionen = Array.from(
      fixture.nativeElement.querySelectorAll('.stupo-option')
    ) as HTMLButtonElement[];

    const option = optionen.find(
      button => button.textContent?.trim() === kennung
    );

    expect(option).toBeDefined();

    option!.click();
    fixture.detectChanges();
  }


  // ==================== Test 1: Komponente ====================

  it('sollte die Modulkomponente erstellen', () => {

    moduleLaden();

    expect(component).toBeTruthy();
  });


  // ==================== Test 2: Modulanzeige ====================

  it('sollte alle Moduldaten korrekt anzeigen', () => {

    moduleLaden();

    const zeilen = fixture.nativeElement.querySelectorAll(
      '.modul-tabelle tbody tr'
    );

    expect(zeilen.length).toBe(3);

    const ersteZeile = zeilen[0].querySelectorAll('td');

    expect(ersteZeile[0].textContent.trim()).toBe('B11');
    expect(ersteZeile[1].textContent.trim()).toBe('Programmieren 1');
    expect(ersteZeile[2].textContent.trim()).toBe('6');
    expect(ersteZeile[3].textContent.trim()).toBe('1');
    expect(ersteZeile[4].textContent.trim()).toBe('08/24');
  });


  // ==================== Test 3: Suche nach Nummer ====================

  it('sollte Module nach Modulnummer suchen', () => {

    moduleLaden();
    sucheEingeben('b11');

    expect(component.gefilterteModule().length).toBe(2);

    expect(
      component.gefilterteModule().every(
        modul => modul.nummer === 'B11'
      )
    ).toBe(true);
  });


  // ==================== Test 4: Suche nach Name ====================

  it('sollte Module nach Modulname suchen', () => {

    moduleLaden();
    sucheEingeben('Mathematik');

    expect(component.gefilterteModule().length).toBe(1);

    expect(
      component.gefilterteModule()[0].name
    ).toBe('Mathematik 1');
  });


  // ==================== Test 5: StuPO 08/24 ====================

  it('sollte nach StuPO 08/24 filtern', () => {

    moduleLaden();
    stupoAuswaehlen('08/24');

    expect(component.gefilterteModule().length).toBe(2);

    expect(
      component.gefilterteModule().every(
        modul => modul.studienordnungKennung === '08/24'
      )
    ).toBe(true);
  });


  // ==================== Test 6: StuPO 17/14 ====================

  it('sollte nach StuPO 17/14 filtern', () => {

    moduleLaden();
    stupoAuswaehlen('17/14');

    expect(component.gefilterteModule().length).toBe(1);

    expect(
      component.gefilterteModule()[0].studienordnungKennung
    ).toBe('17/14');
  });


  // ==================== Test 7: Kombination ====================

  it('sollte Suche und StuPO-Filter kombinieren', () => {

    moduleLaden();

    sucheEingeben('B11');
    stupoAuswaehlen('17/14');

    expect(component.gefilterteModule().length).toBe(1);

    expect(
      component.gefilterteModule()[0].name
    ).toBe('Programmieren Grundlagen');
  });


  // ==================== Test 8: Keine Treffer ====================

  it('sollte bei unbekannter Suche keine Module anzeigen', () => {

    moduleLaden();
    sucheEingeben('XYZ123');

    expect(component.gefilterteModule().length).toBe(0);

    const meldung = fixture.nativeElement.querySelector(
      '.keine-treffer'
    );

    expect(meldung.textContent).toContain(
      'Keine passenden Module gefunden'
    );
  });


  // ==================== Test 9: Zurücksetzen ====================

  it('sollte Suche und Filter zurücksetzen', () => {

    moduleLaden();

    sucheEingeben('B11');
    stupoAuswaehlen('17/14');

    const button = fixture.nativeElement.querySelector(
      '.filter-reset'
    ) as HTMLButtonElement;

    button.click();
    fixture.detectChanges();

    expect(component.suchbegriff()).toBe('');
    expect(component.ausgewaehlteStuPO()).toBe('');
    expect(component.gefilterteModule().length).toBe(3);
  });


  // ==================== Test 10: Keine Anmeldung ====================

  it('sollte bei Status 401 eine Fehlermeldung anzeigen', () => {

    const request = httpMock.expectOne(apiUrl);

    request.flush(null, {
      status: 401,
      statusText: 'Unauthorized'
    });

    fixture.detectChanges();

    expect(component.fehlermeldung()).toBe(
      'Bitte melde dich erneut an.'
    );
  });


  // ==================== Test 11: Keine Berechtigung ====================

  it('sollte bei Status 403 eine Fehlermeldung anzeigen', () => {

    const request = httpMock.expectOne(apiUrl);

    request.flush(null, {
      status: 403,
      statusText: 'Forbidden'
    });

    fixture.detectChanges();

    expect(component.fehlermeldung()).toBe(
      'Du hast keine Berechtigung für die Modulverwaltung.'
    );
  });

    // ==================== Test 12: Erstellungsformular ====================

  it('sollte das Formular zum Erstellen eines Moduls öffnen', () => {

    moduleLaden();

    const button = fixture.nativeElement.querySelector(
      '.modul-erstellen'
    ) as HTMLButtonElement;

    button.click();
    fixture.detectChanges();

    expect(component.formularGeoeffnet()).toBe(true);
    expect(component.ausgewaehltesModul()).toBeFalsy();

    const dialog = fixture.nativeElement.querySelector(
      '.formular-dialog'
    );

    expect(dialog).toBeTruthy();

    expect(dialog.querySelector('h2').textContent.trim())
      .toBe('Modul erstellen');
  });


  // ==================== Test 13: Bearbeitungsformular ====================

  it('sollte das Formular zum Bearbeiten eines Moduls öffnen', () => {

    moduleLaden();

    const button = fixture.nativeElement.querySelector(
      '.modul-bearbeiten'
    ) as HTMLButtonElement;

    button.click();
    fixture.detectChanges();

    expect(component.formularGeoeffnet()).toBe(true);

    const dialog = fixture.nativeElement.querySelector(
      '.formular-dialog'
    );

    expect(dialog).toBeTruthy();

    expect(dialog.querySelector('h2').textContent.trim())
      .toBe('Modul bearbeiten');
  });


  // ==================== Test 14: Moduldaten vorausfüllen ====================

  it('sollte vorhandene Moduldaten beim Bearbeiten vorausfüllen', () => {

    moduleLaden();

    component.modulBearbeiten(testModule[0]);
    fixture.detectChanges();

    expect(component.formular.studienordnungId).toBe(1);
    expect(component.formular.nummer).toBe('B11');
    expect(component.formular.name).toBe('Programmieren 1');
    expect(component.formular.ects).toBe(6);
    expect(component.formular.semester).toBe(1);
    expect(component.formular.modulTyp).toBe('P');

    expect(component.formular.angebotssemester)
      .toBe('WINTERSEMESTER');
  });


  // ==================== Test 15: Formular abbrechen ====================

  it('sollte das Modulformular beim Abbrechen schließen', () => {

    moduleLaden();

    component.modulErstellen();
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector(
      '.formular-abbrechen'
    ) as HTMLButtonElement;

    button.click();
    fixture.detectChanges();

    expect(component.formularGeoeffnet()).toBe(false);

    expect(
      fixture.nativeElement.querySelector('.formular-dialog')
    ).toBeNull();
  });

    // ==================== Test 16: Modul erstellen ====================

  it('sollte ein neues Modul über POST erstellen', () => {

    moduleLaden();

    component.modulErstellen();

    const daten = {
      studienordnungId: 1,
      nummer: 'TEST67',
      name: 'Testmodul',
      ects: 6,
      semester: 2,
      angebotssemester: 'WINTERSEMESTER' as const,
      modulTyp: 'P'
    };

    component.formular = { ...daten };

    component.modulSpeichern();

    const request = httpMock.expectOne(apiUrl);

    // HTTP-Methode und übertragene Daten überprüfen.
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(daten);
    expect(component.speichert()).toBe(true);

    const neuesModul: AdminModul = {
      id: 4,
      ...daten,
      studienordnungKennung: '08/24'
    };

    // Erfolgreiche Erstellung im Backend simulieren.
    request.flush(neuesModul, {
      status: 201,
      statusText: 'Created'
    });

    // Automatische Aktualisierung der Modulliste überprüfen.
    const ladeRequest = httpMock.expectOne(apiUrl);

    expect(ladeRequest.request.method).toBe('GET');

    ladeRequest.flush([...testModule, neuesModul]);

    fixture.detectChanges();

    expect(component.module().length).toBe(4);
    expect(component.module()).toContainEqual(neuesModul);
    expect(component.formularGeoeffnet()).toBe(false);
    expect(component.speichert()).toBe(false);

    expect(component.erfolgsmeldung()).toBe(
      'Das Modul wurde erfolgreich erstellt.'
    );
  });


  // ==================== Test 17: Modul bearbeiten ====================

  it('sollte ein vorhandenes Modul über PUT bearbeiten', () => {

    moduleLaden();

    component.modulBearbeiten(testModule[0]);

    // Vorhandene Moduldaten verändern.
    component.formular.name = 'Programmieren 1 bearbeitet';
    component.formular.ects = 5;
    component.formular.semester = 3;
    component.formular.angebotssemester = 'SOMMERSEMESTER';

    component.modulSpeichern();

    const request = httpMock.expectOne(`${apiUrl}/1`);

    // HTTP-Methode und aktualisierte Daten überprüfen.
    expect(request.request.method).toBe('PUT');

    expect(request.request.body).toEqual({
      studienordnungId: 1,
      nummer: 'B11',
      name: 'Programmieren 1 bearbeitet',
      ects: 5,
      semester: 3,
      angebotssemester: 'SOMMERSEMESTER',
      modulTyp: 'P'
    });

    expect(component.speichert()).toBe(true);

    const bearbeitetesModul: AdminModul = {
      ...testModule[0],
      name: 'Programmieren 1 bearbeitet',
      ects: 5,
      semester: 3,
      angebotssemester: 'SOMMERSEMESTER'
    };

    // Erfolgreiche Bearbeitung im Backend simulieren.
    request.flush(bearbeitetesModul);

    // Aktualisierte Modulliste abrufen.
    const ladeRequest = httpMock.expectOne(apiUrl);

    expect(ladeRequest.request.method).toBe('GET');

    ladeRequest.flush([
      bearbeitetesModul,
      testModule[1],
      testModule[2]
    ]);

    fixture.detectChanges();

    expect(component.module().length).toBe(3);
    expect(component.module()[0]).toEqual(bearbeitetesModul);
    expect(component.formularGeoeffnet()).toBe(false);
    expect(component.speichert()).toBe(false);

    expect(component.erfolgsmeldung()).toBe(
      'Das Modul wurde erfolgreich bearbeitet.'
    );
  });

    // ==================== Hilfsfunktion: Gültiges Formular ====================

  function gueltigesFormularAusfuellen(): void {

    component.modulErstellen();

    component.formular = {
      studienordnungId: 1,
      nummer: 'TEST67',
      name: 'Testmodul',
      ects: 6,
      semester: 2,
      angebotssemester: 'WINTERSEMESTER',
      modulTyp: 'P'
    };
  }


  // ==================== Test 18: Pflichtfelder ====================

  it('sollte das Speichern bei fehlenden Pflichtfeldern verhindern', () => {

    moduleLaden();

    component.modulErstellen();
    component.modulSpeichern();

    expect(component.formularGueltig()).toBe(false);
    expect(component.speichernVersucht()).toBe(true);
    expect(component.formularGeoeffnet()).toBe(true);

    expect(component.formularFehler()).toBe(
      'Bitte überprüfe die markierten Eingabefelder.'
    );

    // Es darf keine Anfrage zum Speichern gesendet werden.
    httpMock.expectNone(apiUrl);
  });


  // ==================== Test 19: Negative LP ====================

  it('sollte negative Leistungspunkte verhindern', () => {

    moduleLaden();
    gueltigesFormularAusfuellen();

    component.formular.ects = -5;
    component.modulSpeichern();

    expect(component.lpUngueltig()).toBe(true);
    expect(component.formularGueltig()).toBe(false);
    expect(component.formularFehler()).not.toBe('');

    httpMock.expectNone(apiUrl);
  });


  // ==================== Test 20: Null LP ====================

  it('sollte null Leistungspunkte verhindern', () => {

    moduleLaden();
    gueltigesFormularAusfuellen();

    component.formular.ects = 0;
    component.modulSpeichern();

    expect(component.lpUngueltig()).toBe(true);
    expect(component.formularGueltig()).toBe(false);

    httpMock.expectNone(apiUrl);
  });


  // ==================== Test 21: Dezimale LP ====================

  it('sollte nicht ganzzahlige Leistungspunkte verhindern', () => {

    moduleLaden();
    gueltigesFormularAusfuellen();

    component.formular.ects = 2.5;
    component.modulSpeichern();

    expect(component.lpUngueltig()).toBe(true);
    expect(component.formularGueltig()).toBe(false);

    httpMock.expectNone(apiUrl);
  });


  // ==================== Test 22: Negatives Fachsemester ====================

  it('sollte negative Fachsemester verhindern', () => {

    moduleLaden();
    gueltigesFormularAusfuellen();

    component.formular.semester = -1;
    component.modulSpeichern();

    expect(component.fachsemesterUngueltig()).toBe(true);
    expect(component.formularGueltig()).toBe(false);

    httpMock.expectNone(apiUrl);
  });


  // ==================== Test 23: Dezimales Fachsemester ====================

  it('sollte nicht ganzzahlige Fachsemester verhindern', () => {

    moduleLaden();
    gueltigesFormularAusfuellen();

    component.formular.semester = 1.5;
    component.modulSpeichern();

    expect(component.fachsemesterUngueltig()).toBe(true);
    expect(component.formularGueltig()).toBe(false);

    httpMock.expectNone(apiUrl);
  });


  // ==================== Test 24: Fachsemester 0 ====================

  it('sollte das Fachsemester 0 erlauben', () => {

    moduleLaden();
    gueltigesFormularAusfuellen();

    component.formular.semester = 0;

    expect(component.fachsemesterUngueltig()).toBe(false);
    expect(component.formularGueltig()).toBe(true);
  });


  // ==================== Test 25: Fehlendes Angebotssemester ====================

  it('sollte das Speichern ohne Angebotssemester verhindern', () => {

    moduleLaden();
    gueltigesFormularAusfuellen();

    component.formular.angebotssemester = '';
    component.modulSpeichern();

    expect(component.angebotssemesterUngueltig()).toBe(true);
    expect(component.formularGueltig()).toBe(false);
    expect(component.formularFehler()).not.toBe('');

    httpMock.expectNone(apiUrl);
  });


  // ==================== Test 26: Gültige Angebotssemester ====================

  it('sollte alle drei gültigen Angebotssemester erlauben', () => {

    moduleLaden();
    gueltigesFormularAusfuellen();

    const angebotssemester = [
      'SOMMERSEMESTER',
      'WINTERSEMESTER',
      'BEIDE'
    ] as const;

    for (const wert of angebotssemester) {

      component.formular.angebotssemester = wert;

      expect(component.angebotssemesterUngueltig()).toBe(false);
      expect(component.formularGueltig()).toBe(true);
    }
  });
    // ==================== Hilfsfunktion: Gültiges Formular ====================

  function gueltigesFormularAusfuellen(): void {

    component.modulErstellen();

    component.formular = {
      studienordnungId: 1,
      nummer: 'TEST67',
      name: 'Testmodul',
      ects: 6,
      semester: 2,
      angebotssemester: 'WINTERSEMESTER',
      modulTyp: 'P'
    };
  }


  // ==================== Pflichtfelder ====================

  it('sollte das Speichern bei fehlenden Pflichtfeldern verhindern', () => {

    moduleLaden();

    component.modulErstellen();
    component.modulSpeichern();

    expect(component.formularGueltig()).toBe(false);
    expect(component.speichernVersucht()).toBe(true);
    expect(component.formularGeoeffnet()).toBe(true);

    expect(component.formularFehler()).toBe(
      'Bitte überprüfe die markierten Eingabefelder.'
    );

    httpMock.expectNone(apiUrl);
  });


  // ==================== Ungültige Leistungspunkte ====================

  it.each([-5, 0, 2.5, null])(
    'sollte ungültige Leistungspunkte (%s) verhindern',
    (ects) => {

      moduleLaden();
      gueltigesFormularAusfuellen();

      component.formular.ects = ects;
      component.modulSpeichern();

      expect(component.lpUngueltig()).toBe(true);
      expect(component.formularGueltig()).toBe(false);
      expect(component.formularFehler()).not.toBe('');

      httpMock.expectNone(apiUrl);
    }
  );


  // ==================== Ungültige Fachsemester ====================

  it.each([-1, 1.5, null])(
    'sollte ungültige Fachsemester (%s) verhindern',
    (semester) => {

      moduleLaden();
      gueltigesFormularAusfuellen();

      component.formular.semester = semester;
      component.modulSpeichern();

      expect(component.fachsemesterUngueltig()).toBe(true);
      expect(component.formularGueltig()).toBe(false);

      httpMock.expectNone(apiUrl);
    }
  );


  // ==================== Gültiges Fachsemester ====================

  it('sollte das Fachsemester 0 erlauben', () => {

    moduleLaden();
    gueltigesFormularAusfuellen();

    component.formular.semester = 0;

    expect(component.fachsemesterUngueltig()).toBe(false);
    expect(component.formularGueltig()).toBe(true);
  });


  // ==================== Fehlendes Angebotssemester ====================

  it('sollte das Speichern ohne Angebotssemester verhindern', () => {

    moduleLaden();
    gueltigesFormularAusfuellen();

    component.formular.angebotssemester = '';
    component.modulSpeichern();

    expect(component.angebotssemesterUngueltig()).toBe(true);
    expect(component.formularGueltig()).toBe(false);
    expect(component.formularFehler()).not.toBe('');

    httpMock.expectNone(apiUrl);
  });


  // ==================== Gültige Angebotssemester ====================

  it.each([
    'SOMMERSEMESTER',
    'WINTERSEMESTER',
    'BEIDE'
  ] as const)(
    'sollte das Angebotssemester %s erlauben',
    (angebotssemester) => {

      moduleLaden();
      gueltigesFormularAusfuellen();

      component.formular.angebotssemester = angebotssemester;

      expect(component.angebotssemesterUngueltig()).toBe(false);
      expect(component.formularGueltig()).toBe(true);
    }
  );


  // ==================== Doppelte Modulnummer ====================

  it('sollte doppelte Modulnummern innerhalb derselben StuPO verhindern', () => {

    moduleLaden();
    gueltigesFormularAusfuellen();

    component.formular.nummer = 'B11';
    component.modulSpeichern();

    expect(component.modulnummerDoppelt()).toBe(true);

    expect(component.formularFehler()).toBe(
      'Diese Modulnummer existiert bereits in der ausgewählten Studienordnung.'
    );

    expect(component.formularGeoeffnet()).toBe(true);

    httpMock.expectNone(apiUrl);
  });


  // ==================== Gleiche Nummer in anderer StuPO ====================

  it('sollte gleiche Modulnummern in unterschiedlichen StuPO erlauben', () => {

    moduleLaden();
    gueltigesFormularAusfuellen();

    component.formular.studienordnungId = 2;
    component.formular.nummer = 'B15';

    expect(component.modulnummerDoppelt()).toBe(false);
    expect(component.formularGueltig()).toBe(true);
  });


  // ==================== Eigene Modulnummer behalten ====================

  it('sollte beim Bearbeiten die eigene Modulnummer erlauben', () => {

    moduleLaden();

    component.modulBearbeiten(testModule[0]);

    expect(component.modulnummerDoppelt()).toBe(false);
    expect(component.formularGueltig()).toBe(true);
  });


  // ==================== Doppelte Nummer beim Bearbeiten ====================

  it('sollte beim Bearbeiten eine bereits vergebene Modulnummer verhindern', () => {

    moduleLaden();

    component.modulBearbeiten(testModule[0]);
    component.formular.nummer = 'B15';

    component.modulSpeichern();

    expect(component.modulnummerDoppelt()).toBe(true);
    expect(component.formularFehler()).not.toBe('');

    httpMock.expectNone(`${apiUrl}/1`);
  });


  // ==================== API-Fehlermeldungen ====================

  const apiFehler = [
    {
      status: 400,
      statusText: 'Bad Request',
      meldung: 'Die eingegebenen Moduldaten sind ungültig.'
    },
    {
      status: 401,
      statusText: 'Unauthorized',
      meldung: 'Bitte melde dich erneut an.'
    },
    {
      status: 403,
      statusText: 'Forbidden',
      meldung: 'Du hast keine Berechtigung für diese Aktion.'
    },
    {
      status: 404,
      statusText: 'Not Found',
      meldung: 'Das Modul oder die Studienordnung wurde nicht gefunden.'
    },
    {
      status: 409,
      statusText: 'Conflict',
      meldung: 'Diese Modulnummer existiert bereits in der ausgewählten Studienordnung.'
    },
    {
      status: 500,
      statusText: 'Internal Server Error',
      meldung: 'Das Modul konnte nicht gespeichert werden.'
    }
  ];

  it.each(apiFehler)(
    'sollte beim Erstellen den API-Fehler $status behandeln',
    ({ status, statusText, meldung }) => {

      moduleLaden();
      gueltigesFormularAusfuellen();

      component.modulSpeichern();

      const request = httpMock.expectOne(apiUrl);

      expect(request.request.method).toBe('POST');

      request.flush(null, {
        status,
        statusText
      });

      fixture.detectChanges();

      expect(component.formularFehler()).toBe(meldung);
      expect(component.speichert()).toBe(false);
      expect(component.formularGeoeffnet()).toBe(true);
      expect(component.erfolgsmeldung()).toBe('');

      // Bei einem Fehler darf die Liste nicht neu geladen werden.
      httpMock.expectNone(apiUrl);
    }
  );


  // ==================== Fehlende Bearbeitungsberechtigung ====================

  it('sollte bei fehlender Bearbeitungsberechtigung Status 403 behandeln', () => {

    moduleLaden();

    component.modulBearbeiten(testModule[0]);
    component.formular.name = 'Bearbeitetes Modul';

    component.modulSpeichern();

    const request = httpMock.expectOne(`${apiUrl}/1`);

    expect(request.request.method).toBe('PUT');

    request.flush(null, {
      status: 403,
      statusText: 'Forbidden'
    });

    expect(component.formularFehler()).toBe(
      'Du hast keine Berechtigung für diese Aktion.'
    );

    expect(component.speichert()).toBe(false);
    expect(component.formularGeoeffnet()).toBe(true);
    expect(component.erfolgsmeldung()).toBe('');

    httpMock.expectNone(apiUrl);
  });


  // ==================== Mehrfaches Speichern verhindern ====================

  it('sollte während des Speicherns keine zweite Anfrage senden', () => {

    moduleLaden();
    gueltigesFormularAusfuellen();

    component.modulSpeichern();

    const request = httpMock.expectOne(apiUrl);

    expect(component.speichert()).toBe(true);

    component.modulSpeichern();

    httpMock.expectNone(apiUrl);

    request.flush(null, {
      status: 500,
      statusText: 'Internal Server Error'
    });

    expect(component.speichert()).toBe(false);
  });

    // ==================== Hilfsfunktion ====================

  function gueltigesFormularAusfuellen(): void {

    component.modulErstellen();

    component.formular = {
      studienordnungId: 1,
      nummer: 'TEST67',
      name: 'Testmodul',
      ects: 6,
      semester: 2,
      angebotssemester: 'WINTERSEMESTER',
      modulTyp: 'P'
    };
  }


  // ==================== Pflichtfelder ====================

  it('sollte fehlende Pflichtfelder erkennen', () => {

    moduleLaden();

    component.modulErstellen();
    component.modulSpeichern();

    expect(component.formularGueltig()).toBe(false);
    expect(component.speichernVersucht()).toBe(true);
    expect(component.formularGeoeffnet()).toBe(true);

    expect(component.formularFehler()).toBe(
      'Bitte überprüfe die markierten Eingabefelder.'
    );

    httpMock.expectNone(apiUrl);
  });


  // ==================== Leistungspunkte ====================

  it.each([-5, 0, 2.5, null])(
    'sollte ungültige Leistungspunkte (%s) verhindern',
    (ects) => {

      moduleLaden();
      gueltigesFormularAusfuellen();

      component.formular.ects = ects;
      component.modulSpeichern();

      expect(component.lpUngueltig()).toBe(true);
      expect(component.formularGueltig()).toBe(false);
      expect(component.formularFehler()).not.toBe('');

      httpMock.expectNone(apiUrl);
    }
  );


  // ==================== Fachsemester ====================

  it.each([-1, 1.5, null])(
    'sollte ungültige Fachsemester (%s) verhindern',
    (semester) => {

      moduleLaden();
      gueltigesFormularAusfuellen();

      component.formular.semester = semester;
      component.modulSpeichern();

      expect(component.fachsemesterUngueltig()).toBe(true);
      expect(component.formularGueltig()).toBe(false);

      httpMock.expectNone(apiUrl);
    }
  );


  it('sollte das Fachsemester 0 erlauben', () => {

    moduleLaden();
    gueltigesFormularAusfuellen();

    component.formular.semester = 0;

    expect(component.fachsemesterUngueltig()).toBe(false);
    expect(component.formularGueltig()).toBe(true);
  });


  // ==================== Angebotssemester ====================

  it('sollte ein fehlendes Angebotssemester erkennen', () => {

    moduleLaden();
    gueltigesFormularAusfuellen();

    component.formular.angebotssemester = '';
    component.modulSpeichern();

    expect(component.angebotssemesterUngueltig()).toBe(true);
    expect(component.formularGueltig()).toBe(false);
    expect(component.formularFehler()).not.toBe('');

    httpMock.expectNone(apiUrl);
  });


  it.each([
    'SOMMERSEMESTER',
    'WINTERSEMESTER',
    'BEIDE'
  ] as const)(
    'sollte das Angebotssemester %s erlauben',
    (angebotssemester) => {

      moduleLaden();
      gueltigesFormularAusfuellen();

      component.formular.angebotssemester = angebotssemester;

      expect(component.angebotssemesterUngueltig()).toBe(false);
      expect(component.formularGueltig()).toBe(true);
    }
  );


  // ==================== Doppelte Modulnummern ====================

  it('sollte doppelte Modulnummern innerhalb derselben StuPO verhindern', () => {

    moduleLaden();
    gueltigesFormularAusfuellen();

    component.formular.nummer = 'B11';
    component.modulSpeichern();

    expect(component.modulnummerDoppelt()).toBe(true);

    expect(component.formularFehler()).toBe(
      'Diese Modulnummer existiert bereits in der ausgewählten Studienordnung.'
    );

    expect(component.formularGeoeffnet()).toBe(true);

    httpMock.expectNone(apiUrl);
  });


  it('sollte gleiche Modulnummern in unterschiedlichen StuPO erlauben', () => {

    moduleLaden();
    gueltigesFormularAusfuellen();

    component.formular.studienordnungId = 2;
    component.formular.nummer = 'B15';

    expect(component.modulnummerDoppelt()).toBe(false);
    expect(component.formularGueltig()).toBe(true);
  });


  it('sollte beim Bearbeiten die eigene Modulnummer erlauben', () => {

    moduleLaden();

    component.modulBearbeiten(testModule[0]);

    expect(component.modulnummerDoppelt()).toBe(false);
    expect(component.formularGueltig()).toBe(true);
  });


  it('sollte beim Bearbeiten doppelte Modulnummern verhindern', () => {

    moduleLaden();

    component.modulBearbeiten(testModule[0]);
    component.formular.nummer = 'B15';

    component.modulSpeichern();

    expect(component.modulnummerDoppelt()).toBe(true);
    expect(component.formularFehler()).not.toBe('');

    httpMock.expectNone(`${apiUrl}/1`);
  });


  // ==================== API-Fehlermeldungen ====================

  const apiFehler = [
    {
      status: 400,
      statusText: 'Bad Request',
      meldung: 'Die eingegebenen Moduldaten sind ungültig.'
    },
    {
      status: 401,
      statusText: 'Unauthorized',
      meldung: 'Bitte melde dich erneut an.'
    },
    {
      status: 403,
      statusText: 'Forbidden',
      meldung: 'Du hast keine Berechtigung für diese Aktion.'
    },
    {
      status: 404,
      statusText: 'Not Found',
      meldung: 'Das Modul oder die Studienordnung wurde nicht gefunden.'
    },
    {
      status: 409,
      statusText: 'Conflict',
      meldung: 'Diese Modulnummer existiert bereits in der ausgewählten Studienordnung.'
    },
    {
      status: 500,
      statusText: 'Internal Server Error',
      meldung: 'Das Modul konnte nicht gespeichert werden.'
    }
  ];


  it.each(apiFehler)(
    'sollte den API-Fehler $status beim Erstellen behandeln',
    ({ status, statusText, meldung }) => {

      moduleLaden();
      gueltigesFormularAusfuellen();

      component.modulSpeichern();

      const request = httpMock.expectOne(apiUrl);

      expect(request.request.method).toBe('POST');

      request.flush(null, {
        status,
        statusText
      });

      fixture.detectChanges();

      expect(component.formularFehler()).toBe(meldung);
      expect(component.speichert()).toBe(false);
      expect(component.formularGeoeffnet()).toBe(true);
      expect(component.erfolgsmeldung()).toBe('');

      httpMock.expectNone(apiUrl);
    }
  );


  // ==================== Bearbeitungsberechtigung ====================

  it('sollte fehlende Bearbeitungsberechtigungen behandeln', () => {

    moduleLaden();

    component.modulBearbeiten(testModule[0]);
    component.formular.name = 'Bearbeitetes Modul';

    component.modulSpeichern();

    const request = httpMock.expectOne(`${apiUrl}/1`);

    expect(request.request.method).toBe('PUT');

    request.flush(null, {
      status: 403,
      statusText: 'Forbidden'
    });

    expect(component.formularFehler()).toBe(
      'Du hast keine Berechtigung für diese Aktion.'
    );

    expect(component.speichert()).toBe(false);
    expect(component.formularGeoeffnet()).toBe(true);
    expect(component.erfolgsmeldung()).toBe('');

    httpMock.expectNone(apiUrl);
  });


  // ==================== Mehrfaches Speichern ====================

  it('sollte mehrfaches Speichern verhindern', () => {

    moduleLaden();
    gueltigesFormularAusfuellen();

    component.modulSpeichern();

    const request = httpMock.expectOne(apiUrl);

    expect(component.speichert()).toBe(true);

    component.modulSpeichern();

    httpMock.expectNone(apiUrl);

    request.flush(null, {
      status: 500,
      statusText: 'Internal Server Error'
    });

    expect(component.speichert()).toBe(false);
  });
});