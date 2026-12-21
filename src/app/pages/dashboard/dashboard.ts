import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { DashboardApiService } from './../../core/services/dashboard-api.service';
import { FormsModule } from "@angular/forms";
import { DashboardResponse, DashboardSemester, ModuleStatus } from './../../models/dashboard.model';
import { WelcomeBox } from './welcome-box/welcome-box';
import { DashboardHeader } from './dashboard-header/dashboard-header';
import { Router} from '@angular/router';
import { DashboardMetrics } from './dashboard-metrics/dashboard-metrics';
import {SemesterCard} from './semester-card/semester-card';
import { DashboardModule } from '../../models/dashboard.model';
import { StatusModal, StatusChange } from './status-modal/status-modal';
import { NotenspiegelImportDialog } from '../../notenspiegel-import-dialog/notenspiegel-import-dialog';

/**
 * Hauptseite nach dem Login.
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [WelcomeBox, DashboardHeader, DashboardMetrics, SemesterCard, StatusModal, FormsModule,NotenspiegelImportDialog ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  private readonly dashboardApi = inject(DashboardApiService);
  private readonly router = inject(Router);

  private readonly cdr = inject(ChangeDetectorRef); // Informiert Angular über Änderungen der Oberfläche.

  dashboard: DashboardResponse | null = null;
  loading = true;
  errorMessage = '';

  selectedModule: DashboardModule | null = null; // Aktuell ausgewähltes Modul für das Statusfenster.
  savingStatus = false; // Zeigt an, ob eine Statusänderung gespeichert wird.
  statusError = ''; // Fehlermeldung bei einer Statusänderung.

  // Steuert, ob die Welcome Box angezeigt wird
  welcomeVisible = true;
  searchTerm = '';
  selectedSemester = 0;
  selectedStatus: ModuleStatus | '' = '';

  notenspiegelDialogGeoeffnet = false;
  notenspiegelImportErfolgreich = false;

  // Die Originaldaten bleiben unverändert.
  getFilteredModules(semester: DashboardSemester): DashboardModule[] {
    const search = this.searchTerm.trim().toLowerCase();
    return semester.modules.filter(m =>
      (m.name.toLowerCase().includes(search) || m.nummer.toLowerCase().includes(search)) &&
      (!this.selectedStatus || m.status === this.selectedStatus));
  }

  get filteredSemesters(): DashboardSemester[] {
    return (this.dashboard?.semesters ?? []).filter(s =>
      (!this.selectedSemester || s.semester === this.selectedSemester) &&
      ((!this.searchTerm.trim() && !this.selectedStatus) || this.getFilteredModules(s).length > 0));
  }

  get totalModuleCount(): number {
    return (this.dashboard?.semesters ?? []).reduce((sum, s) => sum + s.modules.length, 0);
  }

  get visibleModuleCount(): number {
    return this.filteredSemesters.reduce((sum, s) => sum + this.getFilteredModules(s).length, 0);
  }

  // Nur die Darstellung des Balkens berechnen; LP kommen vom Backend.
  lpProzent(erreicht: number, erforderlich: number): number {
    return erforderlich > 0
      ? Math.min(100, Math.max(0, erreicht / erforderlich * 100))
      : 0;
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedSemester = 0;
    this.selectedStatus = '';
  }


  // Lädet beim öffnen die eachten Dashboard-Daten
  ngOnInit(): void { this.loadDashboard();}

  // Holt die Daten des angemeldeten Benutzers
  private loadDashboard(showLoading: boolean = true): void {
    this.loading = showLoading;
    this.errorMessage = '';

    this.dashboardApi.getDashboard().subscribe({

      next: (data) => {

        this.dashboard = data;
        this.welcomeVisible = data.showWelcomeBox;
        this.loading = false;

        this.cdr.markForCheck(); // Aktualisiert die Oberfläche nach der API-Antwort.
      },

      error: (error) => {
        // Zeigt den genauen API-Fehler in der Browser-Konsole
        console.error('Fehler beim Laden des Dashboards:', error);

        // Fehlermeldung für die Benutzerin
        this.errorMessage = 'Das Dashboard konnte nicht geladen werden.';

        // Ladeanzeige beenden
        this.loading = false;

        this.cdr.markForCheck();
      }
    });
  }


  finishOnboardingAndNavigate(path: string): void {
    this.dashboardApi.finishOnboarding().subscribe({
      next: () => this.router.navigate([path]),
      error: () => {
        this.errorMessage = 'Die Aktion konnte nicht gespeichert werden.';
        this.cdr.markForCheck();
      }
    });
  }

  // Wird aufgerufen, wenn man auf "Los geht's" klickt
  startWelcome(): void {

    // Welcome Box sofort ausblenden
    this.welcomeVisible = false;

    this.dashboardApi.finishOnboarding().subscribe({

      next: () => {

        if (this.dashboard) {
          this.dashboard = {
            ...this.dashboard,
            showWelcomeBox: false
          };
        }

        document
          .getElementById('deine-module')
          ?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });

          this.cdr.markForCheck(); // Oberfläche aktualisieren.

      },

      error: () => {
        this.errorMessage =
          'Der Einstieg konnte nicht gespeichert werden.';

          this.cdr.markForCheck();
      }

    });
  }

  //Öffnet das Statusfenster für ein Modul.
  openStatus(modul: DashboardModule): void {
    this.selectedModule = modul;
    this.statusError = '';
  }

  //Schließt das Statusfenster ohne Änderung.
  closeStatus(): void {
    this.selectedModule = null;
    this.statusError = '';
  }

  //Speichert einen neuen Modulstatus im Backend.
  saveStatus(change: StatusChange): void {
    this.savingStatus = true;
    this.statusError = '';
    this.dashboardApi.updateModuleStatus(change.moduleId, change.status, change.note)
    .subscribe({
      next: () => {
        this.savingStatus = false;
        this.selectedModule = null;
        this.loadDashboard(false);// Dashboard ohne Ladeunterbrechung aktualisieren.
        this.cdr.markForCheck(); // Aktualisiert die Oberfläche und schließt das Statusfenster.
      },

      error: (error) => {
        this.savingStatus = false;
        // Fehlende Belegungsvoraussetzungen anzeigen.
        if (error.status === 409) {
          this.statusError = error.error?.message || 'Die Belegungsvoraussetzungen sind nicht erfüllt.';
        } else {
          this.statusError ='Der Modulstatus konnte nicht gespeichert werden.';
        }

        this.cdr.markForCheck(); // Aktualisiert die Fehleranzeige.
      }
  });
  }

  notenspiegelImportOeffnen(): void {
    this.notenspiegelImportErfolgreich = false;
    this.notenspiegelDialogGeoeffnet = true;
  }


  notenspiegelImportSchliessen(): void {
    this.notenspiegelDialogGeoeffnet = false;
    if (this.notenspiegelImportErfolgreich) {
      this.loadDashboard(false);
    }
  }


  notenspiegelImportiert(): void {
    this.notenspiegelImportErfolgreich = true;
  }
}
