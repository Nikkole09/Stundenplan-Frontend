import {
  Component,
  OnInit,
  DestroyRef,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import {
  ActivatedRoute,
  RouterLink,
  Router
} from '@angular/router';

import { FormsModule } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { timer } from 'rxjs';

@Component({
  selector: 'app-passwort-reset',
  imports: [FormsModule, RouterLink],
  templateUrl: './passwort-reset.html',
  styleUrl: './passwort-reset.css'
})
export class PasswortReset implements OnInit {

  token: string = '';

  neuesPasswort: string = '';
  passwortBestaetigung: string = '';

  passwortSichtbar: boolean = false;
  bestaetigungSichtbar: boolean = false;

  fehlermeldung: string = '';
  hinweis: string = '';

  // Zustand der Passwortänderung
  laedt: boolean = false;
  erfolgreich: boolean = false;

  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  // Backend-Schnittstelle zur Passwortänderung
  private readonly apiUrl =
    'http://localhost:8080/api/auth/passwort-neu-setzen';

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router
  ) {}

  // Reset-Token automatisch aus der URL übernehmen
  ngOnInit(): void {
    this.token =
      this.route.snapshot.queryParamMap.get('token') ?? '';
  }

  // Sichtbarkeit des neuen Passworts ändern
  passwortSichtbarkeitUmschalten(): void {
    this.passwortSichtbar = !this.passwortSichtbar;
  }

  // Sichtbarkeit der Passwortbestätigung ändern
  bestaetigungSichtbarkeitUmschalten(): void {
    this.bestaetigungSichtbar = !this.bestaetigungSichtbar;
  }

  // Eingaben überprüfen und Passwort ändern
  passwortAendern(): void {

    // Mehrfaches Absenden verhindern
    if (this.laedt || this.erfolgreich) {
      return;
    }

    this.fehlermeldung = '';
    this.hinweis = '';

    // Reset-Token überprüfen
    if (!this.token.trim() || this.token.length > 128) {
      this.fehlermeldung =
        'Der Reset-Token fehlt oder ist ungültig.';
      return;
    }

    // Pflichtfelder überprüfen
    if (!this.neuesPasswort || !this.passwortBestaetigung) {
      this.fehlermeldung = 'Bitte fülle beide Felder aus.';
      return;
    }

    // Mindestlänge überprüfen
    if (this.neuesPasswort.length < 8) {
      this.fehlermeldung =
        'Das Passwort muss mindestens 8 Zeichen enthalten.';
      return;
    }

    // Maximale Passwortlänge für BCrypt überprüfen
    if (new TextEncoder().encode(this.neuesPasswort).length > 72) {
      this.fehlermeldung = 'Das Passwort ist zu lang.';
      return;
    }

    // Passwortübereinstimmung überprüfen
    if (this.neuesPasswort !== this.passwortBestaetigung) {
      this.fehlermeldung =
        'Die Passwörter stimmen nicht überein.';
      return;
    }

    // Ladevorgang starten
    this.laedt = true;

    // Daten für die Backend-Anfrage
    const request = {
      token: this.token,
      neuesPasswort: this.neuesPasswort
    };

    // Token und neues Passwort an das Backend übermitteln
    this.http.post<{ message: string }>(
      this.apiUrl,
      request
    )
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({

      // Erfolgreiche Passwortänderung
      next: (response) => {

        this.laedt = false;
        this.erfolgreich = true;

        this.hinweis =
          response.message +
          ' Du wirst zur Anmeldung weitergeleitet.';

        // Passworteingaben zurücksetzen
        this.neuesPasswort = '';
        this.passwortBestaetigung = '';

        this.passwortSichtbar = false;
        this.bestaetigungSichtbar = false;

        this.cdr.markForCheck();

        // Nach vier Sekunden zur Anmeldeseite weiterleiten
        timer(4000)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe(() => {
            this.router.navigate(
              ['/anmeldung'],
              { replaceUrl: true }
            );
          });
      },

      // Fehler bei der Passwortänderung behandeln
      error: (error: HttpErrorResponse) => {

        this.laedt = false;

        if (error.status === 400) {
          this.fehlermeldung =
            'Der Reset-Token ist ungültig oder abgelaufen ' +
            'oder das Passwort erfüllt die Anforderungen nicht.';

        } else if (error.status === 0) {
          this.fehlermeldung =
            'Die Verbindung zum Backend ist fehlgeschlagen.';

        } else {
          this.fehlermeldung =
            'Das Passwort konnte nicht geändert werden. ' +
            'Bitte versuche es erneut.';
        }

        this.cdr.markForCheck();
      }
    });
  }
}