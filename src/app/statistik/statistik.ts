import { Component, computed, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { StatistikApiService } from '../core/services/statistik-api.service';
import { StatistikResponse, ModulStatistik } from '../models/statistik.model';
import { AuthService } from '../core/auth/auth.service';


@Component({
  selector: 'app-statistik',
  imports: [],
  templateUrl: './statistik.html',
  styleUrl: './statistik.css',

})
export class Statistik {
  private readonly statistikApi = inject(StatistikApiService);
  private readonly authService = inject(AuthService);
  private statistikAnfrage?: Subscription;

  readonly statistik = signal<StatistikResponse | null>(null);
  readonly fehlermeldung = signal('');
  // Zeigt an ob die PDF gerade erstellt wird
  readonly pdfWirdErstellt = signal(false);

  // Zeigt  Fehler beim PDF-Download an
  readonly pdfFehler = signal('');
  readonly modulPdfWirdErstellt = signal(false);
  readonly modulPdfFehler = signal('');
  // Studienordnungen für die Auswahl
  readonly studienordnungen = [
    { id: 1, kennung: '08/24' },
    { id: 2, kennung: '17/14' }
  ];

  readonly studienordnungId = signal(1);
  readonly fachsemester = signal<number | undefined>(undefined);
  // Speichert Daten der Modulstatistik
  readonly module = signal<ModulStatistik[]>([]);
  readonly modulFehler = signal('');
  readonly moduleWerdenGeladen = signal(false);
  // Zeigt Prozentwerte mit einer Nachkommastelle an
  readonly prozent = new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });
  readonly auffaelligeSemester = computed(() => {
    const semesterMitDaten = (this.statistik()?.semesterListe ?? [])
      .filter((semester) => semester.personen > 0);

    if (semesterMitDaten.length < 2) {
      return [];
    }

    return semesterMitDaten.filter((semester) => {
      const andere = semesterMitDaten.filter(
        (eintrag) => eintrag.semester !== semester.semester
      );
      const fortschritt = andere.reduce(
        (summe, eintrag) => summe + eintrag.fortschritt, 0
      ) / andere.length;
      const bestandeneKurse = andere.reduce(
        (summe, eintrag) => summe + eintrag.bestandeneKurse, 0
      ) / andere.length;

      return fortschritt - semester.fortschritt >= 10
        && bestandeneKurse - semester.bestandeneKurse >= 10;
    }).map((semester) => semester.semester);
  });
  // Prüft ob ein Professorenkonto angemeldet ist
  istProfessor(): boolean {
    return this.authService.isLoggedIn()
      && this.authService.hasRole('ROLE_PROF');
  }
  ngOnInit(): void {
    this.ladeStatistik('WiSe 2025/26');
    this.ladeModulstatistik();
  }

  ladeStatistik(kohorte: string): void {
    this.statistikAnfrage?.unsubscribe();
    this.statistik.set(null);
    this.fehlermeldung.set('');

    this.statistikAnfrage = this.statistikApi.getStatistik(kohorte).subscribe({
      next: (daten) => {
        this.statistik.set(daten);
      },
      error: () => {
        this.fehlermeldung.set('Die Statistik konnte nicht geladen werden.');
      },
    });
  }
  // Ladet allgemeine Statistik als PDF herunter
  statistikPdfHerunterladen(): void {
    const daten = this.statistik();

    if (!daten || this.pdfWirdErstellt()) {
      return;
    }

    this.pdfWirdErstellt.set(true);
    this.pdfFehler.set('');

    this.statistikApi.getStatistikPdf(daten.kohorte).subscribe({
      next: (pdf) => {
        // Erstellt Link für den Download
        const url = URL.createObjectURL(pdf);
        const link = document.createElement('a');

        link.href = url;
        link.download = 'Statistik.pdf';
        link.click();

        // Gibt Speicher wieder frei
        setTimeout(() => URL.revokeObjectURL(url), 1000);

        this.pdfWirdErstellt.set(false);
      },
      error: () => {
        this.pdfFehler.set('PDF konnte nicht erstellt werden!');
        this.pdfWirdErstellt.set(false);
      }
    });
  }
  // Ladet die Module der ausgewählten Studienordnung
  ladeModulstatistik(): void {
    if (!this.istProfessor()) {
      return;
    }

    this.moduleWerdenGeladen.set(true);
    this.modulFehler.set('');
    this.module.set([]);

    this.statistikApi.getModulstatistik(
      this.studienordnungId(),
      this.fachsemester()
    ).subscribe({
      next: (daten) => {
        this.module.set(daten);
        this.moduleWerdenGeladen.set(false);
      },
      error: () => {
        this.modulFehler.set('Die Modulstatistik konnte nicht geladen werden.');
        this.moduleWerdenGeladen.set(false);
      }
    });
  }
  // Ladet die Modulstatistik als PDF herunter
  modulstatistikPdfHerunterladen(): void {
    if (!this.istProfessor() || this.modulPdfWirdErstellt()) {
      return;
    }

    this.modulPdfWirdErstellt.set(true);
    this.modulPdfFehler.set('');

    this.statistikApi.getModulstatistikPdf(
      this.studienordnungId(),
      this.fachsemester()
    ).subscribe({
      next: (pdf) => {
        // Erstellt Link für den Download
        const url = URL.createObjectURL(pdf);
        const link = document.createElement('a');

        link.href = url;
        link.download = 'Modulstatistik.pdf';
        link.click();

        // Gibt Speicher wieder frei
        setTimeout(() => URL.revokeObjectURL(url), 1000);

        this.modulPdfWirdErstellt.set(false);
      },
      error: () => {
        this.modulPdfFehler.set('PDF konnte nicht erstellt werden!');
        this.modulPdfWirdErstellt.set(false);
      }
    });
  }
  ngOnDestroy(): void {
    this.statistikAnfrage?.unsubscribe();
  }
}
