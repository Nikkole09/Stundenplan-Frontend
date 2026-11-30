import { Component, Input } from '@angular/core';

/**
 * Zeigt die drei Kennzahlen des Dashboards.
 *
 * Die Werte kommen aus der Dashboard-API.
 * In dieser Komponente werden keine Testdaten verwendet.
 */
@Component({
  selector: 'app-dashboard-metrics',
  standalone: true,
  templateUrl: './dashboard-metrics.html',
  styleUrl: './dashboard-metrics.css'
})
export class DashboardMetrics {

  @Input({ required: true })
  completedEcts!: number;

  @Input({ required: true })
  totalEcts!: number;

  @Input()
  weightedAverage: number | null = null;

  // Diese Werte werden erst in T4 mit dem Semesterplan verbunden.
  @Input()
  plannedSemesters = 0;

  @Input()
  plannedModules = 0;

  /**
   * Berechnet den LP-Fortschritt in Prozent.
   */
  get ectsProgress(): number {

    if (this.totalEcts <= 0) {
      return 0;
    }

    const percentage =
      (this.completedEcts / this.totalEcts) * 100;

    return Math.min(100, Math.max(0, percentage));
  }

  /**
   * Berechnet die Position der Durchschnittsnote
   * auf der Fortschrittslinie.
   *
   * 1,0 ist die beste Note.
   * 5,0 ist die schlechteste Note.
   */
  get gradeProgress(): number {

    if (this.weightedAverage === null) {
      return 0;
    }

    const percentage =
      ((5 - this.weightedAverage) / 4) * 100;

    return Math.min(100, Math.max(0, percentage));
  }

  /**
   * Formatiert die Note mit deutschem Komma.
   */
  get formattedAverage(): string {

    if (this.weightedAverage === null) {
      return '–';
    }

    return this.weightedAverage.toFixed(2).replace('.', ',');
  }

  /**
   * Die Planungskarte wird in T4 mit echten Daten ergänzt.
   */
  get semesterProgress(): number {

    return Math.min(100, (this.plannedSemesters / 6) * 100);
  }
}
