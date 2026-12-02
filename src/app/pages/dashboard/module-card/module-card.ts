import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DashboardModule } from '../../../models/dashboard.model';

@Component({
  imports: [],
  selector: 'app-module-card',
  standalone: true,
  styleUrl: './module-card.css',
  templateUrl: './module-card.html',
})
export class ModuleCard {
  @Input({ required: true })
  modul!: DashboardModule;

  @Output()
  editStatus = new EventEmitter<DashboardModule>();

  // Öffnet über die Dashboard-Seite das Statusfenster
  openStatus(): void {
    this.editStatus.emit(this.modul);
  }
}
