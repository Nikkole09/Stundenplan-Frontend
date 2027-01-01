import { Component, inject, signal } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { DokumenteApiService } from '../core/services/dokumente-api.service';
import { DashboardHeader } from '../pages/dashboard/dashboard-header/dashboard-header';
import { DashboardApiService } from '../core/services/dashboard-api.service';
import { DashboardUser } from '../models/dashboard.model';

/**
 * Seite mit den Dokumenten.
 * Oben die eigenen PDFs zum Herunterladen,
 * darunter die offiziellen Dokumente der HTW als Links.
 */
@Component({
  selector: 'app-dokumente',
  standalone: true,
  templateUrl: './dokumente.html',
  styleUrl: './dokumente.css',
  imports: [DashboardHeader]
})
export class DokumenteSeite {

  // Service, der die PDFs vom Backend holt
  private readonly dokumenteApi = inject(DokumenteApiService);

  // Holt die User-Daten für den Header mit Name und Profilbild
  private readonly dashboardApi = inject(DashboardApiService);
  readonly user = signal<DashboardUser | null>(null);

  ngOnInit(): void {
    this.dashboardApi.getDashboard().subscribe({
      next: (dashboard) => this.user.set(dashboard.user),
      error: () => this.user.set(null)
    });
  }

  // Für den Zurück-Button
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  // Fehlermeldung, wenn ein Download nicht klappt
  readonly fehlermeldung = signal('');

  // Merkt sich, ob gerade eine PDF geladen wird,
  // damit der Ladekreis im Button angezeigt wird
  readonly fortschrittLaedt = signal(false);
  readonly semesterplanLaedt = signal(false);

  // Wird aufgerufen, wenn man beim Studienfortschritt auf Herunterladen klickt
  studienfortschrittHerunterladen(): void {

    // Nicht zweimal gleichzeitig herunterladen
    if (this.fortschrittLaedt()) {
      return;
    }

    // Ladekreis anzeigen und alte Fehlermeldung löschen
    this.fortschrittLaedt.set(true);
    this.fehlermeldung.set('');

    // PDF über den Service vom Backend holen
    this.dokumenteApi.studienfortschrittPdf()
      // Ladekreis am Ende wieder ausblenden, egal ob es geklappt hat oder nicht
      .pipe(finalize(() => this.fortschrittLaedt.set(false)))
      .subscribe({
        // PDF ist da, jetzt auf dem Computer speichern
        next: (pdf) => this.dateiSpeichern(pdf, 'studienfortschritt.pdf'),
        // Etwas ist schiefgegangen, Fehlermeldung anzeigen
        error: () => this.fehlermeldung.set(
          'Der Studienfortschritt konnte nicht heruntergeladen werden.'
        )
      });
  }

  // Wird aufgerufen, wenn man beim Semesterplan auf Herunterladen klickt
  semesterplanHerunterladen(): void {

    // Nicht zweimal gleichzeitig herunterladen
    if (this.semesterplanLaedt()) {
      return;
    }

    // Ladekreis anzeigen und alte Fehlermeldung löschen
    this.semesterplanLaedt.set(true);
    this.fehlermeldung.set('');

    // PDF über den Service vom Backend holen
    this.dokumenteApi.semesterplanPdf()
      // Ladekreis am Ende wieder ausblenden
      .pipe(finalize(() => this.semesterplanLaedt.set(false)))
      .subscribe({
        // PDF ist da, jetzt auf dem Computer speichern
        next: (pdf) => this.dateiSpeichern(pdf, 'semesterplan.pdf'),
        // Etwas ist schiefgegangen, Fehlermeldung anzeigen
        error: () => this.fehlermeldung.set(
          'Der Semesterplan konnte nicht heruntergeladen werden.'
        )
      });
  }

  // Speichert die PDF-Datei auf dem Computer.
  // Dafür wird ein unsichtbarer Link erstellt und angeklickt.
  private dateiSpeichern(pdf: Blob, dateiname: string): void {
    const url = URL.createObjectURL(pdf);
    const link = document.createElement('a');
    link.href = url;
    link.download = dateiname;
    link.click();
    URL.revokeObjectURL(url);
  }

  // Geht dahin zurück, wo man vorher war, also Übersicht oder Semesterplan
  zurueck(): void {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      // Falls man die Seite direkt geöffnet hat
      this.router.navigate(['/uebersicht']);
    }
  }
}
