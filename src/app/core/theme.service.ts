import { Injectable, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {

  private document = inject(DOCUMENT);

  // Light-Modus als Standardeinstellung
  readonly modus = signal<'light' | 'dark'>('light');

  // Darstellungsmodus ändern
  setzeModus(modus: 'light' | 'dark'): void {
    this.modus.set(modus);

    // Dark-Modus global aktivieren oder deaktivieren
    this.document.documentElement.classList.toggle(
      'dark-mode',
      modus === 'dark'
    );
  }
}