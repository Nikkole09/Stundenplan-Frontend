import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { DashboardHeader } from '../dashboard-header/dashboard-header';
import { ModuleCard } from '../module-card/module-card';
import { DashboardUser, DashboardModule} from '../../../models/dashboard.model';
import { SemesterplanApiService } from '../../../core/services/semesterplan-api.service';
import { SemesterplanSemester, SemesterplanResponse, SemesterplanSaveRequest, SemesterplanPruefRequest, 
            SemesterplanPruefResponse, Planungshinweis, 
              planungshinweisBezeichnung } from '../../../models/semesterplan.model';
import { forkJoin, Subject, switchMap, catchError, of } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { StatusModal, StatusChange } from '../status-modal/status-modal';
import { DashboardApiService } from '../../../core/services/dashboard-api.service';

@Component({
  selector: 'app-semesterplan',
  standalone: true,
  imports: [DashboardHeader, ModuleCard, StatusModal],
  templateUrl: './semesterplan.html',
  styleUrls: ['../dashboard.css', '../dashboard-metrics/dashboard-metrics.css', './semesterplan.css']
})

export class Semesterplan implements OnInit{
  ngOnInit(): void {
    this.planungspruefungInitialisieren();
    this.loadSemesterplan();
  }

  private readonly semesterplanApi = inject(SemesterplanApiService);
  private readonly dashboardApi = inject(DashboardApiService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  // Anfragen zur Prüfung des aktuellen Semesterplans.
  private readonly pruefAnfragen = new Subject<SemesterplanPruefRequest>();

  // Aktuelle Ergebnisse der Planungsprüfung.
  pruefErgebnis: SemesterplanPruefResponse | null = null;
  pruefungLaeuft = false;

  readonly hinweisBezeichnung = planungshinweisBezeichnung;


  loading = true;
  ladeFehler = '';

  // Zustand der Speicherung
  saving = false;
  speicherMeldung = '';
  speicherFehler = '';
  ungespeicherteAenderungen = false;

  // Zustand des Status- und Notendialogs.
  selectedModule: DashboardModule | null = null;
  savingStatus = false;
  statusError = '';
  statusLadeFehler = '';

  // IDs der zuletzt dauerhaft gespeicherten Modulzuordnungen.
  private gespeicherteModulIds = new Set<number>();

  // Persönliche Studiendaten
  user: DashboardUser | null = null;
  studienordnung = '';
  studienbeginn = '';
  totalEcts = 0;

  // Individuell geplante Semester
  semester: SemesterplanSemester[] = [];

  // Verfügbare Module der eigenen StuPO aus der API
  angeboteneModule: DashboardModule[] = [];

  // Zustand des Modulsuchfensters.
  ausgewaehltesSemester: number | null = null;
  suchbegriff = '';
  ausgewaehlteModulIds = new Set<number>();

  // Zustand des Bestätigungsfensters beim Entfernen.
  loeschZiel: {
  semesterNr: number;
  modulId: number | null;
  frage: string;
  } | null = null;

  // ID des aktuell verschobenen Moduls.
  gezogeneModulId: number | null = null;
  // Aktuelle Ablageposition beim Verschieben.
  ablageSemesterNr: number | null = null;
  ablageModulId: number | null = null;
  ablageDanach = false;
  // Zustand des Verschiebedialogs für die Tastaturbedienung.
  verschiebeModul: DashboardModule | null = null;
  verschiebeQuelleSemesterNr: number | null = null;
  verschiebeZielSemesterNr: number | null = null;

  // Lädt den persönlichen Plan und die verfügbaren Module
  loadSemesterplan(): void {
    this.loading = true;
    this.ladeFehler = '';

    forkJoin({
      plan: this.semesterplanApi.getSemesterplan(),
      module: this.semesterplanApi.getVerfuegbareModule()
    }).pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: ({plan, module}) => {
        this.user = plan.user;
        this.studienordnung = plan.studienordnung;
        this.studienbeginn = plan.studienbeginn;
        this.totalEcts = plan.totalEcts ?? 0;

        this.semester = plan.semester;

        this.gespeicherteModulIds = new Set(
          plan.semester.flatMap(s => s.modules.map(m => m.id))
        );

        this.moduldatenUebernehmen(plan, module);

        this.ungespeicherteAenderungen = false;

        this.loading = false;
        this.planPruefen();
        this.cdr.markForCheck();
      },
      error: () => {
        this.ladeFehler = 'Der Semesterplan konnte nicht geladen werden.';

        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

    // Aktualisiert Moduldaten, ohne die persönliche Planung zu ersetzen.
  private moduldatenUebernehmen(
    plan: SemesterplanResponse,
    module: DashboardModule[]
  ): void {
    const moduleNachId = new Map<number, DashboardModule>(
      [
        ...module,
        ...plan.semester.flatMap(s => s.modules)
      ].map(m => [m.id, m])
    );

    this.angeboteneModule = [...moduleNachId.values()];

    this.semester = this.semester.map(s => ({
      ...s,
      modules: s.modules.map(m => moduleNachId.get(m.id) ?? m)
    }));
  }

  // Öffnet den vorhandenen Statusdialog für ein eingeplantes Modul.
openStatus(modul: DashboardModule): void {
  if (
    this.loading ||
    this.ladeFehler ||
    this.saving ||
    this.savingStatus
  ) {
    return;
  }

  this.selectedModule = modul;
  this.statusError = '';
}

// Schließt den Dialog ohne weitere Änderungen.
closeStatus(): void {
  if (this.savingStatus) {
    return;
  }

  this.selectedModule = null;
  this.statusError = '';
}

// Speichert tatsächlichen Modulstatus und Note über die Dashboard-API.
saveStatus(change: StatusChange): void {
  if (
    this.saving ||
    this.savingStatus ||
    this.selectedModule?.id !== change.moduleId
  ) {
    return;
  }

  // Neue bestandene Module dürfen vom Backend nicht neu eingeplant werden.
  if (
    change.status === 'BESTANDEN' &&
    !this.gespeicherteModulIds.has(change.moduleId)
  ) {
    this.statusError =
      'Speichere zuerst deinen Semesterplan, bevor du dieses neu eingeplante Modul als bestanden markierst.';
    return;
  }

  this.savingStatus = true;
  this.statusError = '';

  this.dashboardApi.updateModuleStatus(
    change.moduleId,
    change.status,
    change.note
  ).pipe(
    takeUntilDestroyed(this.destroyRef)
  ).subscribe({
    next: () => {
      this.statusLokalUebernehmen(change);
      this.studienleistungenAktualisieren();
    },

    error: error => {
      this.savingStatus = false;

      // Fehlende tatsächliche Belegungsvoraussetzungen anzeigen.
      if (error.status === 409) {
        this.statusError = error.error?.message ||
          'Die Belegungsvoraussetzungen sind nicht erfüllt.';
      } else {
        this.statusError =
          'Der Modulstatus konnte nicht gespeichert werden.';
      }

      this.cdr.markForCheck();
    }
  });
}

// Übernimmt eine erfolgreich gespeicherte Status- oder Notenänderung.
private statusLokalUebernehmen(change: StatusChange): void {
  const aktualisiere = (m: DashboardModule): DashboardModule =>
    m.id === change.moduleId
      ? {
          ...m,
          status: change.status,
          note: change.status === 'BESTANDEN'
            ? change.note
            : null
        }
      : m;

  this.semester = this.semester.map(s => ({
    ...s,
    modules: s.modules.map(aktualisiere)
  }));

  this.angeboteneModule =
    this.angeboteneModule.map(aktualisiere);
}

// Lädt aktuelle Studienleistungen, ohne lokale Planänderungen zu verlieren.
studienleistungenAktualisieren(): void {
  this.savingStatus = true;
  this.statusLadeFehler = '';

  forkJoin({
    plan: this.semesterplanApi.getSemesterplan(),
    module: this.semesterplanApi.getVerfuegbareModule()
  }).pipe(
    takeUntilDestroyed(this.destroyRef)
  ).subscribe({
    next: ({ plan, module }) => {
      this.moduldatenUebernehmen(plan, module);
      this.savingStatus = false;
      this.selectedModule = null;

      // Planungskonflikte anhand der aktuellen Leistungen prüfen.
      this.planPruefen();

      this.cdr.markForCheck();
    },

    error: () => {
      this.savingStatus = false;
      this.selectedModule = null;

      this.statusLadeFehler =
        'Der Modulstatus wurde gespeichert, aber die aktuellen Moduldaten konnten nicht geladen werden.';

      // Der Status wurde bereits gespeichert.
      this.planPruefen();
      
      this.cdr.markForCheck();
    }
  });
}

  // Semester nach ihrer Semesternummer sortieren.
  get sortierteSemester() {
    return [...this.semester].sort(
      (a, b) => a.semesterNr - b.semesterNr
    );
  }

  // Ermittelt die nächste freie Semesterzahl.
  get naechsteSemesterNr(): number {
    return Math.max(
      0,
      ...this.semester.map(s => s.semesterNr)
    ) + 1;
  }

  // Ermittelt den Semesterzeitraum anhand des Studienbeginns.
  get naechsterZeitraum(): string | null {
    const beginn = /^(WiSe|SoSe)\s+(\d{4})(?:\/\d{2,4})?$/i
    .exec(this.studienbeginn.trim());

    if (!beginn) {
      return null;
    }

    const startjahr = Number(beginn[2]);

    const startHalbjahr =
    beginn[1].toLowerCase() === 'wise' ? 1 : 0;

    const halbjahr =
    startHalbjahr + this.naechsteSemesterNr - 1;

    const jahr = startjahr + Math.floor(halbjahr / 2);

    return halbjahr % 2 === 1
    ? `WiSe ${jahr}/${String(jahr + 1).slice(-2)}`
    : `SoSe ${jahr}`;
  }

  // Erstellt ein neues Semester ohne eingeplante Module.
  semesterHinzufuegen(): void {
    if(this.loading || this.ladeFehler || this.saving){
      return;
    }
    const zeitraum = this.naechsterZeitraum;

    if (!zeitraum) {
      return;
    }

    this.speicherMeldung = '';
    this.speicherFehler = '';

    this.semester = [...this.semester, {
      semesterNr: this.naechsteSemesterNr,
      zeitraum,
      modules: []
    }];

    this.planGeaendert();
  }

  // Filtert die vom Backend gelieferten Module zusätzlich lokal.
  get verfuegbareModule(): DashboardModule[] {
    const eingeplanteIds = new Set(
      this.semester.flatMap(
        s => s.modules.map(m => m.id)
      )
    );

    return this.angeboteneModule.filter(modul => {
      if (
        modul.status === 'BESTANDEN' ||
        eingeplanteIds.has(modul.id)
      ) {
        return false;
      }

      eingeplanteIds.add(modul.id);
      return true;
    });
  }

  // Filtert verfügbare Module anhand des Suchbegriffs.
  get gefilterteModule(): DashboardModule[] {
    const suche = this.suchbegriff.trim().toLowerCase();

    return this.verfuegbareModule.filter(modul =>
      modul.name.toLowerCase().includes(suche) ||
      modul.nummer.toLowerCase().includes(suche)
    );
  }

  // Summiert die LP aller eingeplanten Module
  lp(modules: DashboardModule[]): number {
    return modules.reduce((sum, module) => sum + module.ects, 0);
  }

  // Summiert ausschließlich die LP bestandener Module
  erreichteLp(modules: DashboardModule[]): number {
    return modules
    .filter(module => module.status === 'BESTANDEN')
    .reduce((sum, module) => sum + module.ects, 0);
  }

  // Anzahl aller eingeplanten Module
  get modulAnzahl(): number {
    return this.semester.reduce(
      (sum, semester) => sum + semester.modules.length, 0
    );
  }

  // Summe der einplanierten LP aller Semester
  get gesamtLp(): number {
    return this.semester.reduce(
      (sum, semester) => sum + this.lp(semester.modules), 0
    );
  }

  // Anteil der eingeplanten LP am Studienplan in Prozent
  get planungsFortschritt(): number {
    if (this.totalEcts <= 0) {
      return 0;
    }
    return Math.min(100, (this.gesamtLp / this.totalEcts) * 100);
  }

  // Öffnet die Modulauswahl für das gewählte Semester.
  modulDialogOeffnen(semesterNr: number, dialog: HTMLDialogElement) : void {
    this.ausgewaehltesSemester = semesterNr;
    this.suchbegriff = '';
    this.ausgewaehlteModulIds.clear();

    dialog.showModal();
    this.planPruefen();
  }

  // Schließt das Fenster ohne Übernahme der Auswahl.
  modulDialogSchliessen(dialog: HTMLDialogElement): void {
    dialog.close();

    this.ausgewaehltesSemester = null;
    this.suchbegriff = '';
    this.ausgewaehlteModulIds.clear();
  }

  // Fügt ein Modul zur aktuellen Auswahl hinzu.
  modulAuswaehlen(modulId: number): void {
    this.ausgewaehlteModulIds.add(modulId);
  }

  // Entfernt ein Modul aus der aktuellen Auswahl.
  modulAbwaehlen(modulId: number): void {
    this.ausgewaehlteModulIds.delete(modulId);
  }

  // Liefert ausschließlich noch verfügbare ausgewählte Module.
  get ausgewaehlteModule(): DashboardModule[] {
    return this.verfuegbareModule.filter(modul =>
      this.ausgewaehlteModulIds.has(modul.id)
    );
  }

  // Ordnet die ausgewählten Module dem gewünschten Semester zu.
  moduleHinzufuegen(dialog: HTMLDialogElement): void {
    if(this.loading || this.ladeFehler || this.saving){
      return;
    }

    const ziel = this.semester.find(
      s => s.semesterNr === this.ausgewaehltesSemester
    );

    const module = this.ausgewaehlteModule;

    if (!ziel || module.length === 0) {
      return;
    }

    this.speicherMeldung ='';
    this.speicherFehler ='';

    // Nur die Planung ändern, nicht den tatsächlichen Status oder die Note.
    this.semester = this.semester.map(s =>
      s.semesterNr === ziel.semesterNr
      ? { ...s, modules: [...s.modules, ...module] }
      : s
    );

    this.modulDialogSchliessen(dialog);
    this.planGeaendert();
  }

  // Startet das Verschieben eines Moduls.
dragStart(event: DragEvent, modulId: number): void {
  if (
    this.loading ||
    this.ladeFehler ||
    this.saving ||
    !event.dataTransfer
  ) {
    event.preventDefault();
    return;
  }

  this.gezogeneModulId = modulId;

  event.dataTransfer.setData('text/plain', String(modulId));
  event.dataTransfer.effectAllowed = 'move';
}

// Erlaubt das Ablegen innerhalb einer Semesterkarte.
dragOver(event: DragEvent, semesterNr: number): void {
  if (this.gezogeneModulId === null || this.saving) {
    return;
  }

  if (!this.semester.some(s => s.semesterNr === semesterNr)) {
    return;
  }

  event.preventDefault();

  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move';
  }

  const position = this.ermittleAblageposition(
    event,
    semesterNr
  );
  
  this.ablageSemesterNr = semesterNr;
  
  this.ablageModulId =
    position?.modulId === this.gezogeneModulId
      ? null
      : position?.modulId ?? null;
  
  this.ablageDanach = position?.danach ?? false;
}

// Ermittelt die gewünschte Ablageposition.
private ermittleAblageposition(
  event: DragEvent,
  semesterNr: number
): {
  index: number;
  modulId: number | null;
  danach: boolean;
} | null {
  const semester = this.semester.find(
    s => s.semesterNr === semesterNr
  );

  if (!semester) {
    return null;
  }

  const zeile = event.target instanceof Element
    ? event.target.closest<HTMLElement>('.planned-module-row')
    : null;

  const modulId = Number(zeile?.dataset['modulId']);

  const index = semester.modules.findIndex(
    m => m.id === modulId
  );

  if (!zeile || index === -1) {
    return {
      index: semester.modules.length,
      modulId: null,
      danach: false
    };
  }

  const position = zeile.getBoundingClientRect();

  const danach =
    event.clientY > position.top + position.height / 2;

  return {
    index: index + (danach ? 1 : 0),
    modulId,
    danach
  };
}

// Legt das Modul an der gewünschten Position ab.
drop(event: DragEvent, semesterNr: number): void {
  if (this.gezogeneModulId === null || this.saving) {
    return;
  }

  event.preventDefault();

  const modulId = this.gezogeneModulId;

  const position = this.ermittleAblageposition(
    event,
    semesterNr
  );

  if (position && position.modulId !== modulId) {
    this.modulVerschieben(
      modulId,
      semesterNr,
      position.index
    );
  }

  this.dragEnd();
}

// Entfernt die Hervorhebung beim Verlassen einer Semesterkarte.
dragLeave(event: DragEvent, semesterNr: number): void {
  const karte = event.currentTarget;

  if (
    karte instanceof HTMLElement &&
    event.relatedTarget instanceof Node &&
    karte.contains(event.relatedTarget)
  ) {
    return;
  }

  if (this.ablageSemesterNr === semesterNr) {
    this.ablageSemesterNr = null;
    this.ablageModulId = null;
    this.ablageDanach = false;
  }
}

// Beendet den Verschiebevorgang.
dragEnd(): void {
  this.gezogeneModulId = null;
  this.ablageSemesterNr = null;
  this.ablageModulId = null;
  this.ablageDanach = false;
}

// Verschiebt ein Modul innerhalb oder zwischen Semestern.
private modulVerschieben(
  modulId: number,
  zielSemesterNr: number,
  zielIndex: number
): void {
  if (this.loading || this.ladeFehler || this.saving) {
    return;
  }

  const quelle = this.semester.find(
    s => s.modules.some(m => m.id === modulId)
  );

  const ziel = this.semester.find(
    s => s.semesterNr === zielSemesterNr
  );

  if (!quelle || !ziel) {
    return;
  }

  // Verhindert doppelte Modulzuordnungen.
  const anzahl = this.semester
    .flatMap(s => s.modules)
    .filter(m => m.id === modulId).length;

  if (anzahl !== 1) {
    return;
  }

  const alterIndex = quelle.modules.findIndex(
    m => m.id === modulId
  );

  const modul = quelle.modules[alterIndex];

  const gleicheSemester =
    quelle.semesterNr === ziel.semesterNr;

  const quellModule = quelle.modules.filter(
    m => m.id !== modulId
  );

  const zielModule = gleicheSemester
    ? quellModule
    : [...ziel.modules];

  // Berücksichtigt die entfernte Position im selben Semester.
  if (gleicheSemester && zielIndex > alterIndex) {
    zielIndex--;
  }

  zielIndex = Math.max(
    0,
    Math.min(zielIndex, zielModule.length)
  );

  if (gleicheSemester && zielIndex === alterIndex) {
    return;
  }

  zielModule.splice(zielIndex, 0, modul);

  this.semester = this.semester.map(s => {
    if (s.semesterNr === ziel.semesterNr) {
      return { ...s, modules: zielModule };
    }

    if (s.semesterNr === quelle.semesterNr) {
      return { ...s, modules: quellModule };
    }

    return s;
  });

  this.planGeaendert();
}

// Öffnet den Verschiebedialog per Mausklick oder Tastatur.
verschiebeDialogOeffnen(
  event: KeyboardEvent | MouseEvent,
  semesterNr: number,
  modul: DashboardModule,
  dialog: HTMLDialogElement
): void {
  if (
    this.loading ||
    this.ladeFehler ||
    this.saving
  ) {
    return;
  }

  if (
    event instanceof KeyboardEvent &&
    (
      event.target !== event.currentTarget ||
      (event.key !== 'Enter' && event.key !== ' ')
    )
  ) {
    return;
  }

  event.preventDefault();

  this.verschiebeModul = modul;
  this.verschiebeQuelleSemesterNr = semesterNr;
  this.verschiebeZielSemesterNr = semesterNr;

  dialog.showModal();
}

// Schließt den Verschiebedialog.
verschiebeDialogSchliessen(dialog: HTMLDialogElement): void {
  dialog.close();

  this.verschiebeModul = null;
  this.verschiebeQuelleSemesterNr = null;
  this.verschiebeZielSemesterNr = null;
}

// Verschiebt das Modul in das ausgewählte Semester.
verschiebenBestaetigen(dialog: HTMLDialogElement): void {
  const modul = this.verschiebeModul;

  const ziel = this.semester.find(
    s => s.semesterNr === this.verschiebeZielSemesterNr
  );

  if (
    !modul ||
    !ziel ||
    this.saving ||
    ziel.semesterNr === this.verschiebeQuelleSemesterNr
  ) {
    return;
  }

  this.modulVerschieben(
    modul.id,
    ziel.semesterNr,
    ziel.modules.length
  );

  this.verschiebeDialogSchliessen(dialog);
}

// Prüft, ob ein Modul nach oben oder unten verschoben werden kann.
kannModulUmsortiertWerden(richtung: -1 | 1): boolean {
  const semester = this.semester.find(
    s => s.semesterNr === this.verschiebeQuelleSemesterNr
  );

  const modul = this.verschiebeModul;

  if (
    !semester ||
    !modul ||
    this.saving ||
    this.verschiebeZielSemesterNr !==
      this.verschiebeQuelleSemesterNr
  ) {
    return false;
  }

  const index = semester.modules.findIndex(
    m => m.id === modul.id
  );

  const neuerIndex = index + richtung;

  return index !== -1 &&
    neuerIndex >= 0 &&
    neuerIndex < semester.modules.length;
}

// Verschiebt das Modul um eine Position nach oben oder unten.
modulUmsortieren(
  richtung: -1 | 1,
  dialog: HTMLDialogElement
): void {
  if (!this.kannModulUmsortiertWerden(richtung)) {
    return;
  }

  const semester = this.semester.find(
    s => s.semesterNr === this.verschiebeQuelleSemesterNr
  );

  const modul = this.verschiebeModul;

  if (!semester || !modul) {
    return;
  }

  const index = semester.modules.findIndex(
    m => m.id === modul.id
  );

  const zielIndex = richtung === 1
    ? index + 2
    : index - 1;

  this.modulVerschieben(
    modul.id,
    semester.semesterNr,
    zielIndex
  );

  this.verschiebeDialogSchliessen(dialog);
}

// Kennzeichnet Änderungen am persönlichen Semesterplan.
private planGeaendert(): void {
  this.ungespeicherteAenderungen = true;
  this.speicherMeldung = '';
  this.speicherFehler = '';

  this.planPruefen();
}

// Öffnet das Bestätigungsfenster zum Entfernen eines Moduls.
modulLoeschDialogOeffnen(
  semesterNr: number,
  modul: DashboardModule,
  dialog: HTMLDialogElement
): void {
  if (this.loading || this.ladeFehler || this.saving) {
    return;
  }

  this.loeschZiel = {
    semesterNr,
    modulId: modul.id,
    frage: `Möchtest du „${modul.name}“ wirklich aus deinem Semesterplan löschen?`
  };

  dialog.showModal();
}

// Öffnet das Bestätigungsfenster zum Entfernen eines Semesters.
semesterLoeschDialogOeffnen(
  semesterNr: number,
  dialog: HTMLDialogElement
): void {
  if (this.loading || this.ladeFehler || this.saving) {
    return;
  }

  const semester = this.semester.find(
    s => s.semesterNr === semesterNr
  );

  if (!semester) {
    return;
  }

  const hinweis = semester.modules.length > 0
    ? ' mit allen eingeplanten Modulen'
    : '';

  this.loeschZiel = {
    semesterNr,
    modulId: null,
    frage: `Möchtest du das ${semesterNr}. Semester${hinweis} wirklich löschen?`
  };

  dialog.showModal();
}

// Schließt das Fenster ohne Änderungen.
loeschDialogSchliessen(dialog: HTMLDialogElement): void {
  this.loeschZiel = null;
  dialog.close();
}

// Entfernt bestätigte Module oder Semester aus dem persönlichen Plan.
loeschenBestaetigen(dialog: HTMLDialogElement): void {
  if (
    !this.loeschZiel ||
    this.loading ||
    this.ladeFehler ||
    this.saving
  ) {
    return;
  }

  const ziel = this.loeschZiel;

  const semester = this.semester.find(
    s => s.semesterNr === ziel.semesterNr
  );

  if (!semester) {
    return;
  }

  // Entfernt ein vollständiges Semester aus dem persönlichen Plan.
  if (ziel.modulId === null) {
  this.semester = this.semester.filter(
    s => s.semesterNr !== ziel.semesterNr
  );

  this.planGeaendert();
  this.loeschDialogSchliessen(dialog);

  return;
}

  const modul = semester.modules.find(
    m => m.id === ziel.modulId
  );

  if (!modul) {
    return;
  }

  // Nicht bestandene Module wieder zur Auswahl bereitstellen.
  if (
    modul.status !== 'BESTANDEN' &&
    !this.angeboteneModule.some(m => m.id === modul.id)
  ) {
    this.angeboteneModule = [...this.angeboteneModule, modul];
  }

  // Entfernt nur die Zuordnung zum Semester.
  this.semester = this.semester.map(s =>
    s.semesterNr === ziel.semesterNr
      ? {
          ...s,
          modules: s.modules.filter(m => m.id !== modul.id)
        }
      : s
  );

  this.planGeaendert();

  this.loeschDialogSchliessen(dialog);
}

  // Verarbeitet jeweils die neueste Planungsanfrage.
  private planungspruefungInitialisieren(): void {
    this.pruefAnfragen.pipe(
      switchMap(anfrage =>
        this.semesterplanApi.pruefeSemesterplan(anfrage).pipe(
          catchError(() => of(null))
        )
      ),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(ergebnis => {
      this.pruefErgebnis = ergebnis;
      this.pruefungLaeuft = false;

      this.cdr.markForCheck();
    });
  }

  // Startet die Prüfung des aktuellen Semesterplans.
  private planPruefen(): void {
    if (this.loading || this.ladeFehler) {
      return;
    }

    this.pruefungLaeuft = true;
    this.pruefErgebnis = null;

    this.pruefAnfragen.next({
      ...this.erstellePlanDaten(),
      vorschau: this.ausgewaehltesSemester === null
      ? null
      : {
          semesterNr: this.ausgewaehltesSemester,
  
          modulIds: this.verfuegbareModule.map(
            modul => modul.id
          )
        }
    });
  }

    // Liefert Planungshinweise für ein verfügbares Modul.
  vorschauHinweise(modulId: number): Planungshinweis[] {
    return this.pruefErgebnis?.vorschauKonflikte.find(
      konflikt =>
        konflikt.semesterNr === this.ausgewaehltesSemester &&
        konflikt.modulId === modulId
    )?.hinweise ?? [];
  }

    // Liefert Planungshinweise für ein eingeplantes Modul.
  planungshinweise(
    semesterNr: number,
    modulId: number
  ): Planungshinweis[] {
    return this.pruefErgebnis?.konflikte.find(
      konflikt =>
        konflikt.semesterNr === semesterNr &&
        konflikt.modulId === modulId
    )?.hinweise ?? [];
  }

  // Fasst alle eingeplanten Module mit Konflikten zusammen.
  get planungskonflikte() {
    return this.sortierteSemester.flatMap(s =>
      s.modules.map(modul => ({
        modul,
        semesterNr: s.semesterNr,
        hinweise: this.planungshinweise(
          s.semesterNr,
          modul.id
        )
      })).filter(konflikt =>
        konflikt.hinweise.length > 0
      )
    );
  }

    // Springt von der Konfliktzusammenfassung zum Modul.
  scrollZuModul(modulId: number): void {
    const element = document.getElementById(
      'plan-modul-' + modulId
    );

    element?.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });

    element?.focus({
      preventScroll: true
    });

    // Hebt das betroffene Modul kurz hellgrün hervor.
  element?.animate([
    {
      backgroundColor: 'rgba(131, 174, 72, 0.18)',
      boxShadow: '0 0 0 2px #83ae48'
    },
    {
      backgroundColor: 'rgba(131, 174, 72, 0.18)',
      boxShadow: '0 0 0 2px #83ae48',
      offset: 0.65
    },
    {
      backgroundColor: 'transparent',
      boxShadow: '0 0 0 0 transparent'
    }
  ], {
    duration: 1200,
    easing: 'ease-out'
  });
  }

  // Springt zum entsprechenden Planungskonflikt.
  scrollZuKonflikt(modulId: number): void {
    const element = document.getElementById(
      'planungskonflikt-' + modulId
    );

    element?.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });

    element?.focus({
      preventScroll: true
    });
  }

  // Erstellt die Daten des aktuellen persönlichen Semesterplans.
  private erstellePlanDaten(): SemesterplanSaveRequest {
    return {
      semester: this.sortierteSemester.map(s => ({
        semesterNr: s.semesterNr,
        modulIds: s.modules.map(modul => modul.id)
      }))
    };
  }

  // Überträgt ausschließlich die Semesterzahlen und Modul-IDs.
  planSpeichern(): void {

    if (this.loading || this.ladeFehler || this.saving || this.savingStatus) {
      return;
    }

    const plan = this.erstellePlanDaten();

    this.saving = true;
    this.speicherMeldung = '';
    this.speicherFehler = '';

    this.semesterplanApi.saveSemesterplan(plan)
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({

      next: () => {
        this.saving = false;

        this.gespeicherteModulIds = new Set(
          plan.semester.flatMap(s => s.modulIds)
        );

        this.ungespeicherteAenderungen = false;
        
        this.speicherMeldung =
          'Dein Semesterplan wurde gespeichert.';

        this.cdr.markForCheck();
  

        
      },

      error: () => {
        this.saving = false;

        this.speicherFehler =
          'Der Semesterplan konnte nicht gespeichert werden. Bitte versuche es erneut.';

        this.cdr.markForCheck();
      }
    });
  }
}
