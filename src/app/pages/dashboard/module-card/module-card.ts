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

  @Input() readOnly = false; // Im Semesterplaner soll der Status nur angezeigt werden. bearbeitung kommt später

  @Output()
  editStatus = new EventEmitter<DashboardModule>();

  //  Öffnet das Statusfenster nur bei bearbeitbaren Modulen.
  openStatus(): void {
    if(this.readOnly) {return;}
    this.editStatus.emit(this.modul);
  }
}
