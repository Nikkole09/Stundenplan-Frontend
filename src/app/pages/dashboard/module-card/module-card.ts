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

  // Steuert die Anzeige der Voraussetzungsdetails.
detailsVisible = false;

// Notwendige Voraussetzungen.
get nv() {
  return (this.modul.voraussetzungen ?? [])
    .filter(v => v.typ === 'NV');
}

// Empfohlene Voraussetzungen.
get ev() {
  return (this.modul.voraussetzungen ?? [])
    .filter(v => v.typ === 'EV');
}

// Prüft, ob alle notwendigen Voraussetzungen erfüllt sind.
get nvErfuellt(): boolean {
  return this.nv.length > 0 &&
    this.nv.every(v => v.erfuellt);
}

  
  //  Öffnet das Statusfenster nur bei bearbeitbaren Modulen.
  openStatus(): void {
    if(this.readOnly) {
      return;
    }


    this.editStatus.emit(this.modul);
}
}
