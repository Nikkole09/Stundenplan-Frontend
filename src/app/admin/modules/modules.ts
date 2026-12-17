import {
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AdminModul } from '../../models/admin-modul.model';
import { AdminModulApiService } from '../../core/services/admin-modul-api.service';

/**
 * Zeigt alle vorhandenen Module im Admin-Bereich an.
 */
@Component({
  selector: 'app-modules',
  imports: [],
  templateUrl: './modules.html',
  styleUrl: './modules.css',
})
export class Modules implements OnInit {

  private readonly modulService = inject(AdminModulApiService);
  private readonly destroyRef = inject(DestroyRef);

  // Enthält die geladenen Moduldaten.
  readonly module = signal<AdminModul[]>([]);

  // Zeigt an, ob die Daten gerade geladen werden.
  readonly laedt = signal(true);

  // Enthält eine mögliche Fehlermeldung.
  readonly fehlermeldung = signal('');

  ngOnInit(): void {
    this.moduleLaden();
  }

  /**
   * Ruft alle Module über die Backend-API ab.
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
}