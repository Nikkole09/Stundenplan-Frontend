import { Injectable, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {

  private readonly document = inject(DOCUMENT);

  private readonly storageKey = 'darstellungsModus';

  // Light-Modus als Standardeinstellung
  readonly modus = signal<'light' | 'dark'>('light');

  constructor() {
    this.gespeichertenModusLaden();
  }

  // Darstellungsmodus ändern und speichern
  setzeModus(modus: 'light' | 'dark'): void {
    this.modusAnwenden(modus);

    try {
      this.document.defaultView?.localStorage.setItem(
        this.storageKey,
        modus
      );
    } catch {
      // Moduswechsel bleibt auch ohne Speicherung möglich.
    }
  }

  // Gespeicherten Modus wiederherstellen
  private gespeichertenModusLaden(): void {
    let modus: 'light' | 'dark' = 'light';

    try {
      const gespeichert =
        this.document.defaultView?.localStorage.getItem(
          this.storageKey
        );

      if (gespeichert === 'light' || gespeichert === 'dark') {
        modus = gespeichert;
      }
    } catch {
      // Light-Modus bleibt die Standardeinstellung.
    }

    this.modusAnwenden(modus);
  }

  // Darstellungsmodus global anwenden
  private modusAnwenden(modus: 'light' | 'dark'): void {
    this.modus.set(modus);

    // Dark-Modus global aktivieren oder deaktivieren
    this.document.documentElement.classList.toggle(
      'dark-mode',
      modus === 'dark'
    );
  }
}