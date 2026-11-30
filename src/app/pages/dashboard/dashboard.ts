import { Component, OnInit, inject } from '@angular/core';
import { DashboardApiService } from './../../core/services/dashboard-api.service';
import { DashboardResponse } from './../../models/dashboard.model';
import { WelcomeBox } from './welcome-box/welcome-box';
import { DashboardHeader } from './dashboard-header/dashboard-header';
import { Router, RouterLink } from '@angular/router';
import { DashboardMetrics } from './dashboard-metrics/dashboard-metrics';

/**
 * Hauptseite nach dem Login.
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [WelcomeBox, DashboardHeader, RouterLink, DashboardMetrics],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  private readonly dashboardApi = inject(DashboardApiService);
  private readonly router = inject(Router);

  dashboard: DashboardResponse | null = null;
  loading = true;
  errorMessage = '';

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
      },

      error: (error) => {
        // Zeigt den genauen API-Fehler in der Browser-Konsole
        console.error('Fehler beim Laden des Dashboards:', error);

        // Fehlermeldung für die Benutzerin
        this.errorMessage = 'Das Dashboard konnte nicht geladen werden.';

        // Ladeanzeige beenden
        this.loading = false;
      }
    });
  }


  finishOnboardingAndNavigate(path: string): void {
    this.dashboardApi.finishOnboarding().subscribe({
      next: () => this.router.navigate([path]),
      error: () => {
        this.errorMessage = 'Die Aktion konnte nicht gespeichert werden.';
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

      },

      error: () => {
        this.errorMessage =
          'Der Einstieg konnte nicht gespeichert werden.';
      }

    });
  }
}
