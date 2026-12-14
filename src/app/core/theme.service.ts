import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {

  // Light-Modus als Standardeinstellung
  readonly modus = signal<'light' | 'dark'>('light');

  // Darstellungsmodus ändern
  setzeModus(modus: 'light' | 'dark'): void {
    this.modus.set(modus);
  }
}