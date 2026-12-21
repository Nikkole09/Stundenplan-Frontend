import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { DashboardHeader } from '../dashboard-header/dashboard-header';
import { ModuleCard } from '../module-card/module-card';
import { DashboardUser, DashboardModule} from '../../../models/dashboard.model';
import { SemesterplanApiService } from '../../../core/services/semesterplan-api.service';
import { SemesterplanSemester, SemesterplanSaveRequest } from '../../../models/semesterplan.model';
import { forkJoin } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-semesterplan',
  standalone: true,
  imports: [DashboardHeader, ModuleCard],
  templateUrl: './semesterplan.html',
  styleUrls: ['../dashboard.css', '../dashboard-metrics/dashboard-metrics.css', './semesterplan.css']
})

export class Semesterplan implements OnInit{
  ngOnInit(): void {
    this.loadSemesterplan();
  }

  private readonly semesterplanApi = inject(SemesterplanApiService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);

  loading = true;
  ladeFehler = '';

  // Zustand der Speicherung
  saving = false;
  speicherMeldung = '';
  speicherFehler = '';
  ungespeicherteAenderungen = false;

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
        this.angeboteneModule = module;
        this.ungespeicherteAenderungen = false;

        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.ladeFehler = 'Der Semesterplan konnte nicht geladen werden.';

        this.loading = false;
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

    this.ungespeicherteAenderungen = true;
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

    this.ungespeicherteAenderungen = true;
    this.modulDialogSchliessen(dialog);
  }

  // Überträgt ausschließlich die Semesterzahlen und Modul-IDs.
  planSpeichern(): void {

    if (this.loading || this.ladeFehler || this.saving) {
      return;
    }

    const plan: SemesterplanSaveRequest = {
      semester: this.sortierteSemester.map(s => ({
        semesterNr: s.semesterNr,
        modulIds: s.modules.map(modul => modul.id)
      }))
    };

    this.saving = true;
    this.speicherMeldung = '';
    this.speicherFehler = '';

    this.semesterplanApi.saveSemesterplan(plan)
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({

      next: () => {
        this.saving = false;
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
