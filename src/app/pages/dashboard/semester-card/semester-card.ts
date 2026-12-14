import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ModuleCard } from '../module-card/module-card';
import { DashboardModule, DashboardSemester } from '../../../models/dashboard.model';

@Component({
  imports: [ModuleCard],
  standalone: true,
  selector: 'app-semester-card',
  styleUrl: './semester-card.css',
  templateUrl: './semester-card.html',
})
export class SemesterCard {
  @Input({ required: true })
  semester!:DashboardSemester;

   // Nur die Anzeige filtern, nicht die LP-Berechnung.
   @Input() visibleModules: DashboardModule[] | null = null;

   get displayedModules(): DashboardModule[] {
     return this.visibleModules ?? this.semester.modules;
   }

  @Output()
  editStatus = new EventEmitter<DashboardModule>();

  // Addiert die bestandenen LP dieses Semesters.
  get completedEcts(): number {
    return this.semester.modules
      .filter((modul) => modul.status === 'BESTANDEN')
      .reduce((sum, modul) => sum + modul.ects, 0);
  }

  // Addiert die LP dieses Semesters.
  get totalEcts(): number {
    return this.semester.modules.reduce((sum, modul) => sum + modul.ects, 0);
  }

  // Leitet den Klick auf einen Modulstatus weiter
  onEditStatus(modul: DashboardModule): void {
    this.editStatus.emit(modul);
  }

}
