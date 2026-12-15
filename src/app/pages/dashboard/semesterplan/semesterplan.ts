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
}
