import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { Modules } from './modules';
import {
  AdminModul,
  AdminModulVoraussetzung,
  AdminModulVoraussetzungRequest
} from '../../models/admin-modul.model';

import { vi } from 'vitest';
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

  // Simuliert das Laden vorhandener Modulvoraussetzungen.
function voraussetzungenLaden(
  daten: AdminModulVoraussetzung[] = []
): void {
  const request = httpMock.expectOne(
    `${apiUrl}/1/voraussetzungen`
  );

  expect(request.request.method).toBe('GET');

  request.flush(daten);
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
voraussetzungenLaden();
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
    voraussetzungenLaden();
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
    voraussetzungenLaden();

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
voraussetzungenLaden();

    expect(component.modulnummerDoppelt()).toBe(false);
    expect(component.formularGueltig()).toBe(true);
  });


  it('sollte beim Bearbeiten doppelte Modulnummern verhindern', () => {

    moduleLaden();

   component.modulBearbeiten(testModule[0]);
voraussetzungenLaden();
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
voraussetzungenLaden();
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

  // ==================== T3 #81: Modulvoraussetzungen ====================

const nvVoraussetzung: AdminModulVoraussetzung = {
  lpVoraussetzungId: null,
  modulId: 1,
  voraussetzungTyp: 'NV',
  vorausgesetztesModulId: 2,
  vorausgesetzteModulnummer: 'B15',
  vorausgesetzterModulname: 'Mathematik 1',
  mindestLp: null,
  bisSemester: null
};

const evVoraussetzung: AdminModulVoraussetzung = {
  ...nvVoraussetzung,
  voraussetzungTyp: 'EV'
};

const lpVoraussetzung: AdminModulVoraussetzung = {
  lpVoraussetzungId: 10,
  modulId: 1,
  voraussetzungTyp: 'LP',
  vorausgesetztesModulId: null,
  vorausgesetzteModulnummer: null,
  vorausgesetzterModulname: null,
  mindestLp: 30,
  bisSemester: 2
};

const voraussetzungenUrl = `${apiUrl}/1/voraussetzungen`;

// Öffnet das Bearbeitungsformular mit simulierten Voraussetzungen.
function voraussetzungsformularOeffnen(
  daten: AdminModulVoraussetzung[] = []
): void {
  moduleLaden();
 component.modulBearbeiten(testModule[0]);
  voraussetzungenLaden(daten);
}

// Erstellt passende Eingabedaten für eine Voraussetzung.
function voraussetzungsdaten(
  voraussetzung: AdminModulVoraussetzung
): AdminModulVoraussetzungRequest {
  return {
    voraussetzungTyp: voraussetzung.voraussetzungTyp,
    vorausgesetztesModulId: voraussetzung.vorausgesetztesModulId,
    mindestLp: voraussetzung.mindestLp,
    bisSemester: voraussetzung.bisSemester
  };
}

// ==================== Anzeige und Eingabefelder ====================

it('sollte bestehende Modulvoraussetzungen anzeigen', () => {

  voraussetzungsformularOeffnen([
    nvVoraussetzung,
    lpVoraussetzung
  ]);

  const eintraege = fixture.nativeElement.querySelectorAll(
    '.voraussetzung-eintrag'
  );

  expect(eintraege.length).toBe(2);

  expect(eintraege[0].textContent).toContain('NV');
  expect(eintraege[0].textContent).toContain('Mathematik 1');

  expect(eintraege[1].textContent).toContain('LP');
  expect(eintraege[1].textContent).toContain('30 LP');

  expect(component.voraussetzungenLaedt()).toBe(false);
});


it('sollte eine leere Voraussetzungsliste anzeigen', () => {

  voraussetzungsformularOeffnen();

  const meldung = fixture.nativeElement.querySelector(
    '.voraussetzungen-leer'
  );

  expect(meldung.textContent).toContain(
    'Keine Modulvoraussetzungen vorhanden.'
  );
});


it.each(['NV', 'EV', 'LP'] as const)(
  'sollte die Eingabefelder für %s korrekt anzeigen',
  (typ) => {

    voraussetzungsformularOeffnen();

   const typAuswahl = fixture.nativeElement.querySelector(
  '#voraussetzung-typ'
) as HTMLSelectElement;

typAuswahl.value = typ;

typAuswahl.dispatchEvent(
  new Event('change', { bubbles: true })
);

fixture.detectChanges();

    const modulAuswahl = fixture.nativeElement.querySelector(
      '#vorausgesetztes-modul'
    );

    const lpEingabe = fixture.nativeElement.querySelector(
      '#voraussetzung-lp'
    );

    const semesterEingabe = fixture.nativeElement.querySelector(
      '#voraussetzung-semester'
    );

    if (typ === 'LP') {
      expect(modulAuswahl).toBeNull();
      expect(lpEingabe).not.toBeNull();
      expect(semesterEingabe).not.toBeNull();
    } else {
      expect(modulAuswahl).not.toBeNull();
      expect(lpEingabe).toBeNull();
      expect(semesterEingabe).toBeNull();
    }
  }
);


it('sollte nur andere Module derselben StuPO anbieten', () => {

  voraussetzungsformularOeffnen();

  expect(component.verfuegbareVoraussetzungsmodule())
    .toEqual([testModule[1]]);
});


it('sollte beim Typwechsel nicht benötigte Eingaben zurücksetzen', () => {

  voraussetzungsformularOeffnen();

  component.voraussetzungFormular.vorausgesetztesModulId = 2;

  component.voraussetzungTypWechseln('LP');

  expect(
    component.voraussetzungFormular.vorausgesetztesModulId
  ).toBeNull();

  component.voraussetzungFormular.mindestLp = 30;
  component.voraussetzungFormular.bisSemester = 2;

  component.voraussetzungTypWechseln('EV');

  expect(component.voraussetzungFormular.mindestLp).toBeNull();
  expect(component.voraussetzungFormular.bisSemester).toBeNull();
});

// ==================== Voraussetzungen hinzufügen ====================

it.each([
  nvVoraussetzung,
  evVoraussetzung,
  lpVoraussetzung
])(
  'sollte eine $voraussetzungTyp-Voraussetzung hinzufügen',
  (voraussetzung) => {

    voraussetzungsformularOeffnen();

    component.voraussetzungFormular =
      voraussetzungsdaten(voraussetzung);

    component.voraussetzungSpeichern();

    const request = httpMock.expectOne(voraussetzungenUrl);

    expect(request.request.method).toBe('POST');

    expect(request.request.body).toEqual(
      voraussetzungsdaten(voraussetzung)
    );

    expect(component.voraussetzungSpeichert()).toBe(true);

    request.flush(voraussetzung, {
      status: 201,
      statusText: 'Created'
    });

    voraussetzungenLaden([voraussetzung]);

    expect(component.voraussetzungen()).toEqual([voraussetzung]);
    expect(component.voraussetzungSpeichert()).toBe(false);

    expect(component.voraussetzungErfolg()).toBe(
      'Die Voraussetzung wurde erfolgreich hinzugefügt.'
    );
  }
);


// ==================== Voraussetzungen bearbeiten ====================

it.each([
  {
    bisher: nvVoraussetzung,
    neu: evVoraussetzung,
    endpunkt: 'modul/2'
  },
  {
    bisher: evVoraussetzung,
    neu: nvVoraussetzung,
    endpunkt: 'modul/2'
  },
  {
    bisher: lpVoraussetzung,
    neu: {
      ...lpVoraussetzung,
      mindestLp: 40
    },
    endpunkt: 'lp/10'
  },
  {
    bisher: nvVoraussetzung,
    neu: lpVoraussetzung,
    endpunkt: 'modul/2'
  },
  {
    bisher: lpVoraussetzung,
    neu: nvVoraussetzung,
    endpunkt: 'lp/10'
  }
])(
  'sollte eine Voraussetzung über $endpunkt bearbeiten',
  ({ bisher, neu, endpunkt }) => {

    voraussetzungsformularOeffnen([bisher]);

    component.voraussetzungBearbeiten(bisher);

    expect(component.bearbeiteteVoraussetzung()).toEqual(bisher);

    expect(component.voraussetzungFormular).toEqual(
      voraussetzungsdaten(bisher)
    );

    component.voraussetzungFormular = voraussetzungsdaten(neu);

    component.voraussetzungSpeichern();

    const request = httpMock.expectOne(
      `${voraussetzungenUrl}/${endpunkt}`
    );

    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(voraussetzungsdaten(neu));

    request.flush(neu);

    voraussetzungenLaden([neu]);

    expect(component.voraussetzungen()).toEqual([neu]);
    expect(component.bearbeiteteVoraussetzung()).toBeNull();
    expect(component.voraussetzungSpeichert()).toBe(false);

    expect(component.voraussetzungErfolg()).toBe(
      'Die Voraussetzung wurde erfolgreich bearbeitet.'
    );
  }
);


// ==================== Voraussetzungen entfernen ====================

it.each([
  nvVoraussetzung,
  evVoraussetzung,
  lpVoraussetzung
])(
  'sollte eine $voraussetzungTyp-Voraussetzung entfernen',
  (voraussetzung) => {

    voraussetzungsformularOeffnen([voraussetzung]);

    const bestaetigung = vi.spyOn(window, 'confirm')
      .mockReturnValue(true);

    try {

      const button = fixture.nativeElement.querySelector(
        '.voraussetzung-entfernen'
      ) as HTMLButtonElement;

      button.click();

      expect(bestaetigung).toHaveBeenCalled();

      const endpunkt = voraussetzung.voraussetzungTyp === 'LP'
        ? 'lp/10'
        : 'modul/2';

      const request = httpMock.expectOne(
        `${voraussetzungenUrl}/${endpunkt}`
      );

      expect(request.request.method).toBe('DELETE');

      request.flush(null, {
        status: 204,
        statusText: 'No Content'
      });

      voraussetzungenLaden();

      expect(component.voraussetzungen()).toEqual([]);
      expect(component.voraussetzungSpeichert()).toBe(false);

      expect(component.voraussetzungErfolg()).toBe(
        'Die Voraussetzung wurde erfolgreich entfernt.'
      );

    } finally {
      bestaetigung.mockRestore();
    }
  }
);


it('sollte das Entfernen ohne Bestätigung abbrechen', () => {

  voraussetzungsformularOeffnen([nvVoraussetzung]);

  const bestaetigung = vi.spyOn(window, 'confirm')
    .mockReturnValue(false);

  try {

    component.voraussetzungEntfernen(nvVoraussetzung);

    expect(bestaetigung).toHaveBeenCalled();

    expect(component.voraussetzungen()).toEqual([
      nvVoraussetzung
    ]);

    expect(component.voraussetzungSpeichert()).toBe(false);

    httpMock.expectNone(
      `${voraussetzungenUrl}/modul/2`
    );

  } finally {
    bestaetigung.mockRestore();
  }
});

// ==================== Eingabevalidierung ====================

it.each([null, -5, 0, 2.5])(
  'sollte ungültige Mindestleistungspunkte (%s) verhindern',
  (mindestLp) => {

    voraussetzungsformularOeffnen();

    component.voraussetzungTypWechseln('LP');
    component.voraussetzungFormular.mindestLp = mindestLp;

    component.voraussetzungSpeichern();

    expect(component.voraussetzungGueltig()).toBe(false);
    expect(component.voraussetzungFehler()).not.toBe('');

    httpMock.expectNone(voraussetzungenUrl);
  }
);


it.each([-1, 0, 2.5])(
  'sollte eine ungültige Fachsemestergrenze (%s) verhindern',
  (bisSemester) => {

    voraussetzungsformularOeffnen();

    component.voraussetzungTypWechseln('LP');
    component.voraussetzungFormular.mindestLp = 30;
    component.voraussetzungFormular.bisSemester = bisSemester;

    component.voraussetzungSpeichern();

    expect(component.voraussetzungGueltig()).toBe(false);
    expect(component.voraussetzungFehler()).not.toBe('');

    httpMock.expectNone(voraussetzungenUrl);
  }
);


it('sollte LP-Voraussetzungen ohne Fachsemestergrenze erlauben', () => {

  voraussetzungsformularOeffnen();

  component.voraussetzungTypWechseln('LP');

  component.voraussetzungFormular.mindestLp = 30;
  component.voraussetzungFormular.bisSemester = null;

  expect(component.voraussetzungGueltig()).toBe(true);
});


it.each([null, 1, 3, 999])(
  'sollte eine unzulässige Modulauswahl (%s) verhindern',
  (modulId) => {

    voraussetzungsformularOeffnen();

    component.voraussetzungFormular.vorausgesetztesModulId =
      modulId;

    component.voraussetzungSpeichern();

    expect(component.voraussetzungGueltig()).toBe(false);

    expect(component.voraussetzungFehler()).toBe(
      'Bitte wähle ein gültiges vorausgesetztes Modul aus.'
    );

    httpMock.expectNone(voraussetzungenUrl);
  }
);

// ==================== API-Fehler und Berechtigungen ====================

it.each([
  {
    status: 400,
    statusText: 'Bad Request',
    meldung: 'Die Modulabhängigkeit ist unzulässig.'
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
    meldung: 'Das Modul oder die Voraussetzung wurde nicht gefunden.'
  },
  {
    status: 409,
    statusText: 'Conflict',
    meldung: 'Diese Modulvoraussetzung existiert bereits.'
  },
  {
    status: 500,
    statusText: 'Internal Server Error',
    meldung: 'Die Aktion konnte nicht durchgeführt werden.'
  }
])(
  'sollte den Voraussetzung-API-Fehler $status behandeln',
  ({ status, statusText, meldung }) => {

    voraussetzungsformularOeffnen();

    component.voraussetzungFormular =
      voraussetzungsdaten(nvVoraussetzung);

    component.voraussetzungSpeichern();

    const request = httpMock.expectOne(voraussetzungenUrl);

    expect(request.request.method).toBe('POST');

    request.flush(
      status === 400 || status === 409
        ? { message: meldung }
        : null,
      {
        status,
        statusText
      }
    );

    fixture.detectChanges();

    expect(component.voraussetzungFehler()).toBe(meldung);
    expect(component.voraussetzungSpeichert()).toBe(false);
    expect(component.voraussetzungErfolg()).toBe('');

    const fehlermeldung = fixture.nativeElement.querySelector(
      '.voraussetzungen-bereich .formular-fehler'
    );

    expect(fehlermeldung.textContent).toContain(meldung);

    httpMock.expectNone(voraussetzungenUrl);
  }
);


it('sollte fehlende Berechtigungen beim Laden behandeln', () => {

  moduleLaden();

  component.modulBearbeiten(testModule[0]);

  const request = httpMock.expectOne(voraussetzungenUrl);

  expect(request.request.method).toBe('GET');

  request.flush(null, {
    status: 403,
    statusText: 'Forbidden'
  });

  expect(component.voraussetzungenLaedt()).toBe(false);

  expect(component.voraussetzungFehler()).toBe(
    'Du hast keine Berechtigung für diese Aktion.'
  );
});


it('sollte gespeicherte Voraussetzungen beim erneuten Öffnen laden', () => {

  voraussetzungsformularOeffnen([lpVoraussetzung]);

  component.formularSchliessen();

  expect(component.voraussetzungen()).toEqual([]);

  component.modulBearbeiten(testModule[0]);

  voraussetzungenLaden([lpVoraussetzung]);

  expect(component.voraussetzungen()).toEqual([
    lpVoraussetzung
  ]);
});


it('sollte mehrfaches Speichern von Voraussetzungen verhindern', () => {

  voraussetzungsformularOeffnen();

  component.voraussetzungFormular =
    voraussetzungsdaten(nvVoraussetzung);

  component.voraussetzungSpeichern();

  const request = httpMock.expectOne(voraussetzungenUrl);

  component.voraussetzungSpeichern();

  httpMock.expectNone(voraussetzungenUrl);

  request.flush(nvVoraussetzung);

  voraussetzungenLaden([nvVoraussetzung]);

  expect(component.voraussetzungSpeichert()).toBe(false);
});

  // ==================== T3 #87: Sicheres Löschen von Modulen ====================

  const loeschUrl = `${apiUrl}/1`;

  // Öffnet die Sicherheitsabfrage über den Löschen-Button.
  function loeschdialogOeffnen(): void {
    moduleLaden();

    const button = fixture.nativeElement.querySelector(
      '.modul-loeschen-button'
    ) as HTMLButtonElement;

    button.click();
    fixture.detectChanges();
  }

  // ==================== Löschen-Button und Sicherheitsabfrage ====================

  it('sollte für jedes Modul einen Löschen-Button anzeigen', () => {
    moduleLaden();

    const buttons = fixture.nativeElement.querySelectorAll(
      '.modul-loeschen-button'
    );

    expect(buttons.length).toBe(testModule.length);
  });


  it('sollte den Sicherheitsdialog beim Klick auf Löschen öffnen', () => {
    loeschdialogOeffnen();

    expect(component.zuLoeschendesModul()).toEqual(testModule[0]);

    const dialog = fixture.nativeElement.querySelector(
      '.loesch-dialog'
    );

    expect(dialog).not.toBeNull();
    expect(dialog.textContent).toContain('Modul löschen?');

    httpMock.expectNone(loeschUrl);
  });


  it('sollte die richtigen Moduldaten im Sicherheitsdialog anzeigen', () => {
    loeschdialogOeffnen();

    const dialog = fixture.nativeElement.querySelector(
      '.loesch-modul-info'
    );

    expect(dialog.textContent).toContain('B11');
    expect(dialog.textContent).toContain('Programmieren 1');
    expect(dialog.textContent).toContain('08/24');
  });


  it('sollte vor der dauerhaften Löschung warnen', () => {
    loeschdialogOeffnen();

    const warnung = fixture.nativeElement.querySelector(
      '.loesch-warnung'
    );

    expect(warnung.textContent).toContain(
      'Dieser Vorgang kann nicht rückgängig gemacht werden.'
    );
  });


  // ==================== Abbrechen und Schließen ====================

  it.each([
    '.loesch-abbrechen',
    '.loesch-schliessen'
  ])(
    'sollte den Löschvorgang über %s abbrechen',
    (selektor) => {

      loeschdialogOeffnen();

      const button = fixture.nativeElement.querySelector(
        selektor
      ) as HTMLButtonElement;

      button.click();
      fixture.detectChanges();

      expect(component.zuLoeschendesModul()).toBeNull();
      expect(component.module()).toEqual(testModule);
      expect(component.loescht()).toBe(false);

      expect(
        fixture.nativeElement.querySelector('.loesch-dialog')
      ).toBeNull();

      httpMock.expectNone(loeschUrl);
    }
  );


  it('sollte ohne ausgewähltes Modul keine Löschanfrage senden', () => {
    moduleLaden();

    component.modulLoeschenBestaetigen();

    expect(component.loescht()).toBe(false);

    httpMock.expectNone(
      request => request.method === 'DELETE'
    );
  });


  // ==================== Erfolgreiches Löschen ====================

  it('sollte ein Modul über DELETE erfolgreich löschen', () => {
    loeschdialogOeffnen();

    const button = fixture.nativeElement.querySelector(
      '.loesch-bestaetigen'
    ) as HTMLButtonElement;

    button.click();

    const request = httpMock.expectOne(loeschUrl);

    expect(request.request.method).toBe('DELETE');
    expect(component.loescht()).toBe(true);

    request.flush(null, {
      status: 204,
      statusText: 'No Content'
    });

    const ladeRequest = httpMock.expectOne(apiUrl);

    expect(ladeRequest.request.method).toBe('GET');

    ladeRequest.flush(testModule.slice(1));

    fixture.detectChanges();

    expect(component.loescht()).toBe(false);
    expect(component.zuLoeschendesModul()).toBeNull();

    expect(
      fixture.nativeElement.querySelector('.loesch-dialog')
    ).toBeNull();
  });


  it('sollte nach dem Löschen eine Erfolgsmeldung anzeigen', () => {
    loeschdialogOeffnen();

    component.modulLoeschenBestaetigen();

    httpMock.expectOne(loeschUrl).flush(null, {
      status: 204,
      statusText: 'No Content'
    });

    httpMock.expectOne(apiUrl).flush(testModule.slice(1));

    fixture.detectChanges();

    expect(component.erfolgsmeldung()).toBe(
      'Das Modul "Programmieren 1" wurde erfolgreich gelöscht.'
    );

    expect(fixture.nativeElement.textContent).toContain(
      'Das Modul "Programmieren 1" wurde erfolgreich gelöscht.'
    );
  });


  it('sollte die Modulliste nach dem Löschen automatisch aktualisieren', () => {
    loeschdialogOeffnen();

    component.modulLoeschenBestaetigen();

    httpMock.expectOne(loeschUrl).flush(null, {
      status: 204,
      statusText: 'No Content'
    });

    const ladeRequest = httpMock.expectOne(apiUrl);

    expect(ladeRequest.request.method).toBe('GET');

    ladeRequest.flush(testModule.slice(1));

    fixture.detectChanges();

    expect(component.module().length).toBe(2);

    expect(
      component.module().some(modul => modul.id === 1)
    ).toBe(false);

    const zeilen = fixture.nativeElement.querySelectorAll(
      '.modul-tabelle tbody tr'
    );

    expect(zeilen.length).toBe(2);
  });


  // ==================== Löschschutz bei Abhängigkeiten ====================

  it('sollte eine blockierte Löschung bei bestehenden Abhängigkeiten behandeln', () => {
    loeschdialogOeffnen();

    component.modulLoeschenBestaetigen();

    const meldung =
      'Das Modul kann nicht gelöscht werden, da noch Abhängigkeiten bestehen.';

    const request = httpMock.expectOne(loeschUrl);

    expect(request.request.method).toBe('DELETE');

    request.flush(
      { message: meldung },
      {
        status: 409,
        statusText: 'Conflict'
      }
    );

    fixture.detectChanges();

    expect(component.loeschFehler()).toBe(meldung);
    expect(component.loescht()).toBe(false);
    expect(component.module()).toEqual(testModule);
    expect(component.erfolgsmeldung()).toBe('');

    expect(component.zuLoeschendesModul()).toEqual(
      testModule[0]
    );

    const fehler = fixture.nativeElement.querySelector(
      '.loesch-fehler'
    );

    expect(fehler.textContent).toContain(meldung);

    httpMock.expectNone(apiUrl);
  });


  // ==================== API-Fehler und Berechtigungen ====================

  const loeschApiFehler = [
    {
      status: 401,
      statusText: 'Unauthorized',
      meldung: 'Bitte melde dich erneut an.'
    },
    {
      status: 403,
      statusText: 'Forbidden',
      meldung: 'Du hast keine Berechtigung, Module zu löschen.'
    },
    {
      status: 404,
      statusText: 'Not Found',
      meldung: 'Das Modul wurde nicht gefunden.'
    },
    {
      status: 409,
      statusText: 'Conflict',
      meldung: 'Das Modul kann nicht gelöscht werden, da noch Abhängigkeiten bestehen.'
    },
    {
      status: 500,
      statusText: 'Internal Server Error',
      meldung: 'Das Modul konnte nicht gelöscht werden. Bitte versuche es erneut.'
    }
  ];


  it.each(loeschApiFehler)(
    'sollte den Lösch-API-Fehler $status behandeln',
    ({ status, statusText, meldung }) => {

      loeschdialogOeffnen();

      component.modulLoeschenBestaetigen();

      const request = httpMock.expectOne(loeschUrl);

      expect(request.request.method).toBe('DELETE');

      request.flush(null, {
        status,
        statusText
      });

      fixture.detectChanges();

      expect(component.loeschFehler()).toBe(meldung);
      expect(component.loescht()).toBe(false);
      expect(component.erfolgsmeldung()).toBe('');
      expect(component.module()).toEqual(testModule);

      expect(component.zuLoeschendesModul()).toEqual(
        testModule[0]
      );

      const fehler = fixture.nativeElement.querySelector(
        '.loesch-fehler'
      );

      expect(fehler.textContent).toContain(meldung);

      httpMock.expectNone(apiUrl);
    }
  );


  // ==================== Mehrfache Löschanfragen verhindern ====================

  it('sollte mehrfache Löschanfragen verhindern', () => {
    loeschdialogOeffnen();

    component.modulLoeschenBestaetigen();

    const request = httpMock.expectOne(loeschUrl);

    expect(component.loescht()).toBe(true);

    component.modulLoeschenBestaetigen();

    httpMock.expectNone(loeschUrl);

    request.flush(null, {
      status: 204,
      statusText: 'No Content'
    });

    httpMock.expectOne(apiUrl).flush(testModule.slice(1));

    expect(component.loescht()).toBe(false);
  });


  it('sollte die Dialog-Buttons während des Löschens deaktivieren', () => {
    loeschdialogOeffnen();

    component.modulLoeschenBestaetigen();

    const request = httpMock.expectOne(loeschUrl);

    fixture.detectChanges();

    const bestaetigen = fixture.nativeElement.querySelector(
      '.loesch-bestaetigen'
    ) as HTMLButtonElement;

    const abbrechen = fixture.nativeElement.querySelector(
      '.loesch-abbrechen'
    ) as HTMLButtonElement;

    const schliessen = fixture.nativeElement.querySelector(
      '.loesch-schliessen'
    ) as HTMLButtonElement;

    expect(bestaetigen.disabled).toBe(true);
    expect(abbrechen.disabled).toBe(true);
    expect(schliessen.disabled).toBe(true);

    expect(bestaetigen.textContent).toContain(
      'Wird gelöscht'
    );

    request.flush(null, {
      status: 204,
      statusText: 'No Content'
    });

    httpMock.expectOne(apiUrl).flush(testModule.slice(1));
  });


  // ==================== Fehlermeldungen zurücksetzen ====================

  it('sollte alte Löschfehler beim erneuten Öffnen zurücksetzen', () => {
    loeschdialogOeffnen();

    component.modulLoeschenBestaetigen();

    httpMock.expectOne(loeschUrl).flush(null, {
      status: 409,
      statusText: 'Conflict'
    });

    expect(component.loeschFehler()).not.toBe('');

    component.modulLoeschenAbbrechen();

    component.modulLoeschenOeffnen(testModule[1]);

    fixture.detectChanges();

    expect(component.loeschFehler()).toBe('');

    expect(component.zuLoeschendesModul()).toEqual(
      testModule[1]
    );

    expect(
      fixture.nativeElement.querySelector('.loesch-fehler')
    ).toBeNull();
  });
});