import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { DashboardApiService } from './../../core/services/dashboard-api.service';
import { DashboardResponse } from './../../models/dashboard.model';
import { WelcomeBox } from './welcome-box/welcome-box';
import { DashboardHeader } from './dashboard-header/dashboard-header';
import { Router, RouterLink } from '@angular/router';
import { DashboardMetrics } from './dashboard-metrics/dashboard-metrics';
import {SemesterCard} from './semester-card/semester-card';
import { DashboardModule } from '../../models/dashboard.model';
import { StatusModal, StatusChange } from './status-modal/status-modal';

/**
 * Hauptseite nach dem Login.
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [WelcomeBox, DashboardHeader, RouterLink, DashboardMetrics, SemesterCard, StatusModal],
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


  // Lädet beim öffnen die eachten Dashboard-Daten
  ngOnInit(): void { this.loadDashboard();}

  // Holt die Daten des angemeldeten Benutzers
  private loadDashboard(): void {
    this.loading = true;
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
        this.loadDashboard(); // Nach dem Speichern alle Kennzahlen neu laden.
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
}
