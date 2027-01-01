import { Component, OnChanges, Input, Output, EventEmitter, SimpleChanges, AfterViewInit, ViewChild, ElementRef} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DashboardModule, ModuleStatus } from '../../../models/dashboard.model';

export interface StatusChange {
  moduleId: number;
  status: ModuleStatus;
  note: number | null;
}

@Component({
  imports: [FormsModule],
  selector: 'app-status-modal',
  styleUrl: './status-modal.css',
  templateUrl: './status-modal.html',
})
export class StatusModal implements OnChanges, AfterViewInit {

  @Input({ required: true })
  modul!: DashboardModule;

  @Input()
  saving = false;

  @Input() // Fehlermeldung vom Backend.
  serverError = '';

  @Output()
  cancelStatus = new EventEmitter<void>();

  @Output()
  save = new EventEmitter<StatusChange>();

  draftStatus: ModuleStatus = 'OFFEN';
  draftNote = '';
  errorMessage = '';

  /**
   * Lädt die bisherigen Werte beim Öffnen.
   */
  ngOnChanges(changes: SimpleChanges): void {

    if (!changes['modul'] || !this.modul) {
      return;
    }

    this.draftStatus = this.modul.status;

    this.draftNote = this.modul.note === null
      ? ''
      : String(this.modul.note).replace('.', ',');

    this.errorMessage = '';
  }

  /**
   * Wählt einen neuen Status aus.
   */
  selectStatus(status: ModuleStatus): void {
    if (this.saving) {
      return;
    }

    this.draftStatus = status;
    this.errorMessage = '';
    this.serverError = '';
  }

  /**
   * Prüft die Note und gibt die Änderung weiter.
   */
  submit(): void {
    if (this.saving) {
      return;
    }

    let note: number | null = null;

    // Nur bestandene Module erhalten eine Note.
    if (this.draftStatus === 'BESTANDEN') {
      const value = this.draftNote.trim().replace(',', '.');
      if (value !== '') {
        note = Number(value);
        if (!Number.isFinite(note) || note < 1 || note > 4) { // Bestandene Module dürfen nur Noten von 1,0 bis 4,0 haben.
         this.errorMessage ='Bitte eine Note zwischen 1,0 und 4,0 eingeben.';
         return;
        }
      }
    }

    console.log('Eingegebene Note:', this.draftNote);
    console.log('Verarbeitete Note:', note);
    console.log('Ausgewählter Status:', this.draftStatus);
    // Gibt den neuen Status und die gültige Note weiter.
    this.save.emit({
      moduleId: this.modul.id,
      status: this.draftStatus,
      note
    });
  }

  /**
   * Schließt das Fenster ohne Speicherung.
   */
  close(): void {
    if (this.saving) {
      return;
    }

    this.cancelStatus.emit();
  }

  // Referenz auf das native Dialogelement.
  @ViewChild('statusDialog')
  private readonly statusDialog!: ElementRef<HTMLDialogElement>;
  // Öffnet das Statusfenster nach dem Laden der Ansicht.
  ngAfterViewInit(): void {
    this.statusDialog.nativeElement.showModal();
  }
}
