import { Component } from '@angular/core';
import { DashboardHeader } from '../dashboard-header/dashboard-header';
import { ModuleCard } from '../module-card/module-card';
import { DashboardUser, DashboardModule} from '../../../models/dashboard.model';

@Component({
  selector: 'app-semesterplan',
  standalone: true,
  imports: [DashboardHeader, ModuleCard],
  templateUrl: './semesterplan.html',
  styleUrls: ['../dashboard.css', '../dashboard-metrics/dashboard-metrics.css', './semesterplan.css']
})

export class Semesterplan {

  // Persönliche Studiendaten
  user: DashboardUser | null = null;
  studienordnung = '';
  studienbeginn = '';
  totalEcts = 0;

  // Individuell geplante Semester
  semester: {
    semesterNr: number;
    zeitraum: string;
    modules: DashboardModule[];
  }[] = [];

  // Semester nach ihrer Semesternummer sortieren.
  get sortierteSemester() {
    return [...this.semester].sort(
      (a, b) => a.semesterNr - b.semesterNr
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
}
