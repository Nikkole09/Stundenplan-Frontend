import { Injectable, computed, signal } from '@angular/core';

// Legt die möglichen Kontotypen fest
export type Kontotyp = 'professor' | 'studierende';

// Legt fest, welche Informationen ein Benutzerkonto enthält
export interface Benutzerkonto {
  id: number;
  typ: Kontotyp;
  name: string;
  email: string;
}

@Injectable({
  providedIn: 'root',
})
export class AccountListData {

  // ==============================
  // 1. Gemeinsame Beispieldaten
  // ==============================

  // Speichert alle Benutzerkonten zentral im Service.
  // Dadurch bleiben Änderungen beim Navigieren erhalten.
  private readonly kontenDaten = signal<Benutzerkonto[]>([
    {
      id: 1,
      typ: 'professor',
      name: 'Dr. Anna Weber',
      email: 'anna.weber@htw-berlin.de'
    },
    {
      id: 2,
      typ: 'professor',
      name: 'Prof. Julia Müller',
      email: 'julia.mueller@htw-berlin.de'
    },
    {
      id: 3,
      typ: 'professor',
      name: 'Dr. Maria Schmidt',
      email: 'maria.schmidt@htw-berlin.de'
    },
    {
      id: 4,
      typ: 'studierende',
      name: 'Lisa Wagner',
      email: 'lisa.wagner@student.htw-berlin.de'
    },
    {
      id: 5,
      typ: 'studierende',
      name: 'Laura Becker',
      email: 'laura.becker@student.htw-berlin.de'
    },
    {
      id: 6,
      typ: 'studierende',
      name: 'Sophie Hoffmann',
      email: 'sophie.hoffmann@student.htw-berlin.de'
    }
  ]);

  // Stellt die Konten anderen Komponenten zum Lesen bereit
  readonly konten = this.kontenDaten.asReadonly();

  // ==============================
  // 2. Anzahl der Benutzerkonten
  // ==============================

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

  // ==============================
  // 3. Benutzerkonto löschen
  // ==============================

  // Entfernt ein Konto anhand seiner eindeutigen ID.
  // Aktuell werden ausschließlich Beispieldaten verändert.
  kontoLoeschen(id: number) {
    this.kontenDaten.update(konten =>
      konten.filter(konto => konto.id !== id)
    );
  }
}