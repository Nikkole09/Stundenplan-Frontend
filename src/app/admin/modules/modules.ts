import {
  Component,
  DestroyRef,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AdminModul,
  AdminModulRequest,
  Angebotssemester
} from '../../models/admin-modul.model';
import { AdminModulApiService } from '../../core/services/admin-modul-api.service';
import { FormsModule } from '@angular/forms';

/**
 * Zeigt alle vorhandenen Module im Admin-Bereich an.
 * Ermöglicht das Erstellen und Bearbeiten von Modulen,
 * die Suche sowie die Filterung nach Studienordnung.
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


  // ==================== Speicherzustand ====================

  // Zeigt an, ob ein Modul gerade gespeichert wird.
  readonly speichert = signal(false);

  // Enthält die Erfolgsmeldung nach dem Speichern.
  readonly erfolgsmeldung = signal('');

  // Enthält Fehler beim Speichern eines Moduls.
  readonly formularFehler = signal('');

  // Zeigt an, ob das Speichern bereits versucht wurde.
  readonly speichernVersucht = signal(false);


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
    angebotssemester: '' as Angebotssemester | '',
    modulTyp: ''
  };

  /**
   * Öffnet ein leeres Formular zum Erstellen eines Moduls.
   */
  modulErstellen(): void {

    this.formularFehler.set('');
    this.erfolgsmeldung.set('');
    this.speichernVersucht.set(false);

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

    this.formularFehler.set('');
    this.erfolgsmeldung.set('');
    this.speichernVersucht.set(false);

    this.ausgewaehltesModul.set(modul);

    this.formular = {
      studienordnungId: modul.studienordnungId,
      nummer: modul.nummer,
      name: modul.name,
      ects: modul.ects,
      semester: modul.semester,
      angebotssemester: modul.angebotssemester ?? '',
      modulTyp: modul.modulTyp
    };

    this.formularGeoeffnet.set(true);
  }

  /**
   * Schließt das Formular, sofern kein Speichervorgang läuft.
   */
  formularSchliessen(): void {

    if (this.speichert()) {
      return;
    }

    this.formularGeoeffnet.set(false);
    this.ausgewaehltesModul.set(null);
    this.formularFehler.set('');
    this.speichernVersucht.set(false);
  }


  // ==================== Formularvalidierung ====================

  /**
   * Prüft, ob die Leistungspunkte gültig sind.
   */
  lpUngueltig(): boolean {

    const ects = this.formular.ects;

    return ects === null ||
      !Number.isInteger(ects) ||
      ects <= 0;
  }

  /**
   * Prüft, ob das Fachsemester gültig ist.
   */
  fachsemesterUngueltig(): boolean {

    const semester = this.formular.semester;

    return semester === null ||
      !Number.isInteger(semester) ||
      semester < 0;
  }

  /**
   * Prüft, ob ein gültiges Angebotssemester ausgewählt wurde.
   */
  angebotssemesterUngueltig(): boolean {

    const angebotssemester = this.formular.angebotssemester;

    return angebotssemester !== 'SOMMERSEMESTER' &&
      angebotssemester !== 'WINTERSEMESTER' &&
      angebotssemester !== 'BEIDE';
  }

  /**
   * Überprüft, ob alle vom Backend benötigten
   * Eingabedaten gültig sind.
   */
  formularGueltig(): boolean {

    const daten = this.formular;

    return (
      daten.studienordnungId !== null &&
      daten.studienordnungId > 0 &&
      daten.nummer.trim().length > 0 &&
      daten.nummer.trim().length <= 20 &&
      daten.name.trim().length > 0 &&
      !this.lpUngueltig() &&
      !this.fachsemesterUngueltig() &&
      !this.angebotssemesterUngueltig() &&
      daten.modulTyp.trim().length > 0 &&
      daten.modulTyp.trim().length <= 10
    );
  }

  /**
   * Überprüft, ob die Modulnummer innerhalb derselben
   * Studienordnung bereits vergeben ist.
   */
  modulnummerDoppelt(): boolean {

    return this.module().some(modul =>
      modul.studienordnungId === this.formular.studienordnungId &&
      modul.nummer === this.formular.nummer.trim() &&
      modul.id !== this.ausgewaehltesModul()?.id
    );
  }


  // ==================== Modul speichern ====================

  /**
   * Erstellt ein neues Modul oder aktualisiert
   * ein vorhandenes Modul über die Backend-API.
   */
  modulSpeichern(): void {

    if (this.speichert()) {
      return;
    }

    this.speichernVersucht.set(true);
    this.formularFehler.set('');
    this.erfolgsmeldung.set('');

    // Pflichtfelder und Zahlenwerte überprüfen.
    if (!this.formularGueltig()) {

      this.formularFehler.set(
        'Bitte überprüfe die markierten Eingabefelder.'
      );

      return;
    }

    // Doppelte Modulnummer innerhalb derselben StuPO verhindern.
    if (this.modulnummerDoppelt()) {

      this.formularFehler.set(
        'Diese Modulnummer existiert bereits in der ausgewählten Studienordnung.'
      );

      return;
    }

    // Gültige Formulardaten für die Backend-API vorbereiten.
    const daten: AdminModulRequest = {
      studienordnungId: this.formular.studienordnungId!,
      nummer: this.formular.nummer.trim(),
      name: this.formular.name.trim(),
      ects: this.formular.ects!,
      semester: this.formular.semester!,
      modulTyp: this.formular.modulTyp.trim(),
      angebotssemester: this.formular.angebotssemester as Angebotssemester
    };

    const modul = this.ausgewaehltesModul();

    this.speichert.set(true);

    // Je nach Formularmodus POST oder PUT ausführen.
    const anfrage = modul
      ? this.modulService.updateModul(modul.id, daten)
      : this.modulService.createModul(daten);

    anfrage
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({

        next: () => {

          this.speichert.set(false);

          this.erfolgsmeldung.set(
            modul
              ? 'Das Modul wurde erfolgreich bearbeitet.'
              : 'Das Modul wurde erfolgreich erstellt.'
          );

          this.formularSchliessen();

          // Aktualisierte Modulliste aus dem Backend abrufen.
          this.moduleLaden();
        },

        error: (fehler: HttpErrorResponse) => {

          this.speichert.set(false);

          switch (fehler.status) {

            case 400:
              this.formularFehler.set(
                'Die eingegebenen Moduldaten sind ungültig.'
              );
              break;

            case 401:
              this.formularFehler.set(
                'Bitte melde dich erneut an.'
              );
              break;

            case 403:
              this.formularFehler.set(
                'Du hast keine Berechtigung für diese Aktion.'
              );
              break;

            case 404:
              this.formularFehler.set(
                'Das Modul oder die Studienordnung wurde nicht gefunden.'
              );
              break;

            case 409:
              this.formularFehler.set(
                'Diese Modulnummer existiert bereits in der ausgewählten Studienordnung.'
              );
              break;

            default:
              this.formularFehler.set(
                'Das Modul konnte nicht gespeichert werden.'
              );
          }
        }
      });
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