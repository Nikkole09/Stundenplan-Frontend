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
});