import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Observable, of, Subject, throwError } from 'rxjs';
import { vi } from 'vitest';

import { Semesterplan } from './semesterplan';
import { SemesterplanApiService } from '../../../core/services/semesterplan-api.service';
import { DashboardApiService } from '../../../core/services/dashboard-api.service';
import { DashboardModule } from '../../../models/dashboard.model';

import {
  SemesterplanPruefRequest,
  SemesterplanPruefResponse,
  SemesterplanResponse,
  SemesterplanSaveRequest
} from '../../../models/semesterplan.model';

describe('Semesterplan – Statusbearbeitung', () => {

  let fixture: ComponentFixture<Semesterplan>;
  let component: Semesterplan;

  // Beispieldaten für die automatisierten Tests.
  const mathe: DashboardModule = {
    id: 1,
    nummer: 'B15',
    name: 'Mathematik 1',
    semester: 1,
    ects: 5,
    status: 'OFFEN',
    note: null,
    teile: []
  };

  const programmierung: DashboardModule = {
    ...mathe,
    id: 2,
    nummer: 'B21',
    name: 'Programmierung 2',
    semester: 2,
    voraussetzungen: [{
      typ: 'NV',
      beschreibung: 'Mathematik 1',
      erfuellt: false,
      erforderlicheLp: null,
      erreichteLp: null
    }]
  };

  const wahlpflicht: DashboardModule = {
    ...mathe,
    id: 3,
    nummer: 'WP1',
    name: 'Wahlpflichtmodul'
  };

  const bestanden: DashboardModule = {
    ...mathe,
    status: 'BESTANDEN',
    note: 1.7
  };

  function planAntwort(
    module = [mathe, programmierung]
  ): SemesterplanResponse {
    return {
      user: {
        id: 1,
        name: 'Teststudentin',
        email: 'test@example.org',
        profilbildUrl: null
      },
      studienordnung: '08/24',
      studienbeginn: 'WiSe 2024/25',
      totalEcts: 180,
      semester: [{
        semesterNr: 3,
        zeitraum: 'WiSe 2025/26',
        modules: [...module]
      }]
    };
  }

  // Simuliert die Semesterplan-API.
  function erstellePlanApi() {
    return {
      getSemesterplan: vi.fn(() => of(planAntwort())),

      getVerfuegbareModule:
        vi.fn(() => of([wahlpflicht])),

      saveSemesterplan:
        vi.fn((_plan: SemesterplanSaveRequest) => of(void 0)),

      pruefeSemesterplan:
        vi.fn((_anfrage: SemesterplanPruefRequest) =>
          of<SemesterplanPruefResponse>({
            konflikte: [],
            vorschauKonflikte: []
          })
        )
    };
  }

  // Simuliert die Dashboard-API.
  function erstelleDashboardApi() {
    return {
      updateModuleStatus: vi.fn(
        (
          _id: number,
          _status: string,
          _note: number | null
        ): Observable<void> => of(void 0)
      )
    };
  }

  let planApi: ReturnType<typeof erstellePlanApi>;
  let dashboardApi: ReturnType<typeof erstelleDashboardApi>;

  beforeEach(async () => {
    planApi = erstellePlanApi();
    dashboardApi = erstelleDashboardApi();

    await TestBed.configureTestingModule({
      imports: [Semesterplan],
      providers: [
        {
          provide: SemesterplanApiService,
          useValue: planApi
        },
        {
          provide: DashboardApiService,
          useValue: dashboardApi
        }
      ]
    })
    .overrideComponent(Semesterplan, {
      set: { template: '' }
    })
    .compileComponents();

    fixture = TestBed.createComponent(Semesterplan);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // 1. Statusdialog öffnen und abbrechen.
  it('öffnet und schließt den Statusdialog ohne Speicherung', () => {
    component.openStatus(mathe);

    expect(component.selectedModule?.id).toBe(mathe.id);

    component.closeStatus();

    expect(component.selectedModule).toBeNull();

    expect(
      dashboardApi.updateModuleStatus
    ).not.toHaveBeenCalled();
  });

  // 2. Status, Note, LP und Voraussetzungen aktualisieren.
  it('speichert Status und Note, aktualisiert LP und lässt den Plan unverändert', () => {

    const programmierungAktuell: DashboardModule = {
      ...programmierung,
      voraussetzungen: programmierung.voraussetzungen!.map(v => ({
        ...v,
        erfuellt: true
      }))
    };

    planApi.getSemesterplan.mockReturnValueOnce(
      of(planAntwort([bestanden, programmierungAktuell]))
    );

    component.openStatus(mathe);

    component.saveStatus({
      moduleId: mathe.id,
      status: 'BESTANDEN',
      note: 1.7
    });

    expect(
      dashboardApi.updateModuleStatus
    ).toHaveBeenCalledWith(1, 'BESTANDEN', 1.7);

    expect(
      component.semester[0].modules[0]
    ).toEqual(bestanden);

    expect(
      component.erreichteLp(component.semester[0].modules)
    ).toBe(5);

    expect(
      component.semester[0].modules[1]
        .voraussetzungen?.[0].erfuellt
    ).toBe(true);

    expect(component.selectedModule).toBeNull();

    expect(
      component.ungespeicherteAenderungen
    ).toBe(false);

    expect(planApi.saveSemesterplan).not.toHaveBeenCalled();
  });

  // 3. Fehlende tatsächliche NV.
  it('zeigt bei fehlenden tatsächlichen NV die Backend-Fehlermeldung an', () => {

    dashboardApi.updateModuleStatus.mockReturnValueOnce(
      throwError(() => ({
        status: 409,
        error: {
          message: 'Notwendige Voraussetzung fehlt.'
        }
      }))
    );

    component.openStatus(programmierung);

    component.saveStatus({
      moduleId: 2,
      status: 'BELEGT',
      note: null
    });

    expect(component.statusError)
      .toBe('Notwendige Voraussetzung fehlt.');

    expect(component.selectedModule?.id).toBe(2);

    expect(
      component.semester[0].modules[1].status
    ).toBe('OFFEN');

    expect(component.savingStatus).toBe(false);

    expect(
      planApi.getSemesterplan
    ).toHaveBeenCalledTimes(1);
  });

  // 4. Allgemeine Backend-Fehler.
  it('zeigt bei anderen API-Fehlern eine allgemeine Fehlermeldung an', () => {

    dashboardApi.updateModuleStatus.mockReturnValueOnce(
      throwError(() => ({ status: 500 }))
    );

    component.openStatus(mathe);

    component.saveStatus({
      moduleId: 1,
      status: 'BELEGT',
      note: null
    });

    expect(component.statusError)
      .toBe('Der Modulstatus konnte nicht gespeichert werden.');

    expect(component.selectedModule?.id).toBe(1);

    expect(
      component.semester[0].modules[0].status
    ).toBe('OFFEN');
  });

  // 5. Ungespeicherte Planung und Planungsprüfung erhalten.
  it('erhält ungespeicherte Semester und Modulzuordnungen beim Nachladen', () => {

    component.semester = [
      {
        semesterNr: 3,
        zeitraum: 'WiSe 2025/26',
        modules: [programmierung]
      },
      {
        semesterNr: 4,
        zeitraum: 'SoSe 2026',
        modules: [wahlpflicht, mathe]
      },
      {
        semesterNr: 5,
        zeitraum: 'WiSe 2026/27',
        modules: []
      }
    ];

    component.ungespeicherteAenderungen = true;

    planApi.getSemesterplan.mockReturnValueOnce(
      of(planAntwort([bestanden, programmierung]))
    );

    component.openStatus(mathe);

    component.saveStatus({
      moduleId: 1,
      status: 'BESTANDEN',
      note: 1.7
    });

    expect(
      component.semester.map(s =>
        s.modules.map(m => m.id)
      )
    ).toEqual([[2], [3, 1], []]);

    expect(
      component.semester[1].modules[1]
    ).toEqual(bestanden);

    expect(component.ungespeicherteAenderungen)
      .toBe(true);

    expect(planApi.saveSemesterplan)
      .not.toHaveBeenCalled();

    expect(planApi.pruefeSemesterplan)
      .toHaveBeenLastCalledWith({
        semester: [
          { semesterNr: 3, modulIds: [2] },
          { semesterNr: 4, modulIds: [3, 1] },
          { semesterNr: 5, modulIds: [] }
        ],
        vorschau: null
      });
  });

  // 6. Noch nicht gespeicherte Modulzuordnungen.
  it('verhindert das vorzeitige Bestehen eines noch nicht gespeicherten Moduls', () => {

    component.semester[0].modules = [
      mathe,
      programmierung,
      wahlpflicht
    ];

    component.ungespeicherteAenderungen = true;

    component.openStatus(wahlpflicht);

    component.saveStatus({
      moduleId: 3,
      status: 'BESTANDEN',
      note: 2
    });

    expect(
      dashboardApi.updateModuleStatus
    ).not.toHaveBeenCalled();

    expect(component.statusError)
      .toContain('Speichere zuerst deinen Semesterplan');

    component.closeStatus();
    component.planSpeichern();

    const wpBestanden: DashboardModule = {
      ...wahlpflicht,
      status: 'BESTANDEN',
      note: 2
    };

    planApi.getSemesterplan.mockReturnValueOnce(
      of(planAntwort([mathe, programmierung, wpBestanden]))
    );

    component.openStatus(wahlpflicht);

    component.saveStatus({
      moduleId: 3,
      status: 'BESTANDEN',
      note: 2
    });

    expect(
      dashboardApi.updateModuleStatus
    ).toHaveBeenCalledWith(3, 'BESTANDEN', 2);

    expect(
      component.semester[0].modules[2]
    ).toEqual(wpBestanden);
  });

  // 7. Fehler beim Nachladen und erneuter Versuch.
  it('zeigt einen Nachladefehler an und ermöglicht erneutes Laden', () => {

    planApi.getSemesterplan.mockReturnValueOnce(
      throwError(() => ({ status: 500 }))
    );

    component.openStatus(mathe);

    component.saveStatus({
      moduleId: 1,
      status: 'BESTANDEN',
      note: 1.7
    });

    expect(
      component.semester[0].modules[0]
    ).toEqual(bestanden);

    expect(component.statusLadeFehler).not.toBe('');
    expect(component.selectedModule).toBeNull();

    planApi.getSemesterplan.mockReturnValueOnce(
      of(planAntwort([bestanden, programmierung]))
    );

    component.studienleistungenAktualisieren();

    expect(component.statusLadeFehler).toBe('');

    expect(
      dashboardApi.updateModuleStatus
    ).toHaveBeenCalledTimes(1);
  });

  // 8. Mehrfache Speicheranfragen verhindern.
  it('verhindert mehrfache Statusanfragen und Schließen während der Speicherung', () => {

    const antwort = new Subject<void>();

    dashboardApi.updateModuleStatus.mockReturnValueOnce(
      antwort
    );

    planApi.getSemesterplan.mockReturnValueOnce(
      of(planAntwort([bestanden, programmierung]))
    );

    component.openStatus(mathe);

    const change = {
      moduleId: 1,
      status: 'BESTANDEN' as const,
      note: 1.7
    };

    component.saveStatus(change);
    component.saveStatus(change);
    component.closeStatus();

    expect(
      dashboardApi.updateModuleStatus
    ).toHaveBeenCalledTimes(1);

    expect(component.selectedModule?.id).toBe(1);

    antwort.next();
    antwort.complete();

    expect(component.selectedModule).toBeNull();
    expect(component.savingStatus).toBe(false);
  });
});