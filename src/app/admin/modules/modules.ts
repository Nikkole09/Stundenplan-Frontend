import {Component,DestroyRef,computed, inject,  OnInit, signal} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AdminModul } from '../../models/admin-modul.model';
import { AdminModulApiService } from '../../core/services/admin-modul-api.service';
import { FormsModule } from '@angular/forms';

/**
 * Zeigt alle vorhandenen Module im Admin-Bereich an.
 * Ermöglicht die Suche nach Modulnummer und Modulname
 * sowie die Filterung nach Studienordnung.
 */
@Component({
  selector: 'app-modules',
  imports: [FormsModule],
  templateUrl: './modules.html',
  styleUrl: './modules.css',
})
export class Modules implements OnInit {

  private readonly modulService = inject(AdminModulApiService);
  private readonly destroyRef = inject(DestroyRef);


  // ==================== Moduldaten ====================

  // Enthält alle geladenen Module.
  readonly module = signal<AdminModul[]>([]);

  // Zeigt an, ob die Daten gerade geladen werden.
  readonly laedt = signal(true);

  // Enthält mögliche Fehlermeldungen.
  readonly fehlermeldung = signal('');


// ==================== Modulverwaltung ====================

// Zeigt an, ob das Modulformular geöffnet ist.
readonly formularGeoeffnet = signal(false);

// Enthält das Modul, das bearbeitet werden soll.
readonly ausgewaehltesModul = signal<AdminModul | null>(null);

// Enthält die Eingabedaten des Formulars.
formular = {
  studienordnungId: null as number | null,
  nummer: '',
  name: '',
  ects: null as number | null,
  semester: null as number | null,
  angebotssemester: '',
  modulTyp: ''
};

/**
 * Öffnet ein leeres Formular zum Erstellen eines Moduls.
 */
modulErstellen(): void {
  this.ausgewaehltesModul.set(null);

  this.formular = {
    studienordnungId: null,
    nummer: '',
    name: '',
    ects: null,
    semester: null,
    angebotssemester: '',
    modulTyp: ''
  };

  this.formularGeoeffnet.set(true);
}

/**
 * Öffnet das Formular mit den vorhandenen Moduldaten.
 */
modulBearbeiten(modul: AdminModul): void {
  this.ausgewaehltesModul.set(modul);

  this.formular = {
    studienordnungId: modul.studienordnungId,
    nummer: modul.nummer,
    name: modul.name,
    ects: modul.ects,
    semester: modul.semester,
    angebotssemester: '',
    modulTyp: modul.modulTyp
  };

  this.formularGeoeffnet.set(true);
}

/**
 * Schließt das Modulformular.
 */
formularSchliessen(): void {
  this.formularGeoeffnet.set(false);
  this.ausgewaehltesModul.set(null);
}

  // ==================== Suche und Filter ====================

  // Speichert den eingegebenen Suchbegriff.
  readonly suchbegriff = signal('');

  // Speichert die ausgewählte Studienordnungs-ID.
  readonly ausgewaehlteStuPO = signal('');


  // ==================== Studienordnungen ====================

  /**
   * Ermittelt die verfügbaren Studienordnungen
   * automatisch aus den geladenen Moduldaten.
   * Doppelte Studienordnungen werden vermieden.
   */
  readonly studienordnungen = computed(() => {
    const ordnungen = new Map<number, string>();

    for (const modul of this.module()) {
      ordnungen.set(
        modul.studienordnungId,
        modul.studienordnungKennung
      );
    }

    return Array.from(ordnungen, ([id, kennung]) => ({
      id,
      kennung
    }));
  });

  /**
   * Zeigt die Kennung der ausgewählten Studienordnung
   * im Dropdown an.
   */
  readonly ausgewaehlteStuPOKennung = computed(() =>
    this.studienordnungen().find(
      stupo => String(stupo.id) === this.ausgewaehlteStuPO()
    )?.kennung ?? 'Alle StuPO'
  );


  // ==================== Gefilterte Modulliste ====================

  /**
   * Filtert die Module nach Modulnummer, Modulname
   * und ausgewählter Studienordnung.
   */
  readonly gefilterteModule = computed(() => {

    const suche = this.suchbegriff().trim().toLowerCase();
    const stupo = this.ausgewaehlteStuPO();

    return this.module().filter(modul => {

      // Suche nach Modulnummer oder Modulname.
      const passtZurSuche =
        modul.nummer.toLowerCase().includes(suche) ||
        modul.name.toLowerCase().includes(suche);

      // Filterung nach Studienordnung.
      const passtZurStuPO =
        stupo === '' ||
        String(modul.studienordnungId) === stupo;

      // Beide Bedingungen müssen erfüllt sein.
      return passtZurSuche && passtZurStuPO;
    });
  });


  // ==================== Initialisierung ====================

  ngOnInit(): void {
    this.moduleLaden();
  }


  // ==================== Backend-Anbindung ====================

  /**
   * Ruft alle vorhandenen Module über die Backend-API ab.
   */
  moduleLaden(): void {

    this.laedt.set(true);
    this.fehlermeldung.set('');
    this.module.set([]);

    this.modulService.getModule()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({

        next: (daten) => {
          this.module.set(daten);
          this.laedt.set(false);
        },

        error: (fehler: HttpErrorResponse) => {

          if (fehler.status === 401) {

            this.fehlermeldung.set(
              'Bitte melde dich erneut an.'
            );

          } else if (fehler.status === 403) {

            this.fehlermeldung.set(
              'Du hast keine Berechtigung für die Modulverwaltung.'
            );

          } else {

            this.fehlermeldung.set(
              'Die Module konnten nicht geladen werden.'
            );

          }

          this.laedt.set(false);
        }
      });
  }


  // ==================== Filter zurücksetzen ====================

  /**
   * Setzt den Suchbegriff und die ausgewählte
   * Studienordnung zurück.
   */
  filterZuruecksetzen(): void {
    this.suchbegriff.set('');
    this.ausgewaehlteStuPO.set('');
  }

}