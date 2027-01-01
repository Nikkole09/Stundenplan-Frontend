import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { Subscription } from 'rxjs';

// Legt die möglichen Kontotypen fest
export type Kontotyp = 'professor' | 'studierende';

// Legt fest, welche Informationen ein Benutzerkonto enthält
export interface Benutzerkonto {
  id: number;
  typ: Kontotyp;
  name: string;
  email: string;
}

// Legt fest, welche Kontodaten das Backend zurückgibt
interface BenutzerkontoResponse {
  id: number;
  name: string;
  email: string;
  rolle: 'ROLE_PROF' | 'ROLE_STUDENT';
}

@Injectable()

export class AccountListData {

  // 1. Verbindung zum Backend

  // Ermöglicht HTTP-Anfragen an das Backend
  private readonly http = inject(HttpClient);

  // Beendet laufende Anfragen beim Verlassen des Admin-Bereichs
  private readonly destroyRef = inject(DestroyRef);

  // API zum Abrufen aller Professoren- und Studierendenkonten
  private readonly apiUrl = 'http://localhost:8080/api/admin/accounts';

  // Speichert das Abonnement der aktuellen Ladeanfrage
  private ladeAnfrage?: Subscription;

  // 2. Gemeinsame Benutzerkonten
  // Speichert die vom Backend geladenen Benutzerkonten
  private readonly kontenDaten = signal<Benutzerkonto[]>([]);

  // Stellt die Konten anderen Komponenten zum Lesen bereit
  readonly konten = this.kontenDaten.asReadonly();


  // 3. Ladezustand und Fehlermeldungen

  // Zeigt an, ob die Benutzerkonten gerade geladen werden
  private readonly ladezustand = signal(false);

  // Speichert eine mögliche Fehlermeldung
  private readonly ladefehler = signal('');

  // Stellt den Ladezustand und die Fehlermeldung zum Lesen bereit
  readonly laedt = this.ladezustand.asReadonly();
  readonly fehler = this.ladefehler.asReadonly();


  // 4. Anzahl der Benutzerkonten

  // Berechnet automatisch die Anzahl der Professorenkonten
  anzahlProfessoren = computed(() =>
    this.konten().filter(konto =>
      konto.typ === 'professor'
    ).length
  );

  // Berechnet automatisch die Anzahl der Studierendenkonten
  anzahlStudierende = computed(() =>
    this.konten().filter(konto =>
      konto.typ === 'studierende'
    ).length
  );

  // 5. Benutzerkonten aus dem Backend laden

    kontenLaden(aktualisierungErzwingen = false): void {
    // Verhindert mehrere gleichzeitige Anfragen
    if (this.ladezustand() && !aktualisierungErzwingen) {
      return;
    }

    // Beendet eine laufende Ladeanfrage bei erzwungener Aktualisierung
    if (aktualisierungErzwingen) {
      this.ladeAnfrage?.unsubscribe();
    }

    // Bereitet den Ladevorgang vor
    this.ladezustand.set(true);
    this.ladefehler.set('');
    this.kontenDaten.set([]);

    // Ruft alle Benutzerkonten aus dem Backend ab
    this.ladeAnfrage = this.http.get<BenutzerkontoResponse[]>(this.apiUrl)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (antwort) => {
        // Wandelt die Backend-Rollen in unsere Kontotypen um
        const konten: Benutzerkonto[] = antwort.map(konto => ({
          id: konto.id,
          name: konto.name,
          email: konto.email,
          typ: konto.rolle === 'ROLE_PROF'
            ? 'professor'
            : 'studierende'
        }));

        // Speichert die geladenen Konten
        this.kontenDaten.set(konten);
        this.ladezustand.set(false);
      },
      error: () => {
        // Zeigt eine verständliche Meldung an, wenn das Laden fehlschlägt
        this.ladefehler.set(
          'Die Benutzerkonten konnten nicht geladen werden. Bitte versuche es erneut.'
        );
        this.ladezustand.set(false);
      }
    });
  }
}