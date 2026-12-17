import { Component, computed, inject, signal } from '@angular/core';
import { ProfilApiService, type Profil } from '../core/services/profil-api.service';

@Component({
  selector: 'app-profil',
  templateUrl: './profil.html',
})
export class ProfilSeite {
  private readonly profilApi = inject(ProfilApiService);

  readonly profil = signal<Profil | null>(null);
  readonly fehlermeldung = signal('');

  readonly initialen = computed(() => {
    const name = this.profil()?.name.trim() ?? '';

    return name.split(/\s+/)
      .slice(0, 2)
      .map((teil) => teil.charAt(0))
      .join('')
      .toUpperCase();
  });

  ngOnInit(): void {
    this.profilApi.ladeProfil().subscribe({
      next: (profil) => this.profil.set(profil),
      error: () => this.fehlermeldung.set('Das Profil konnte nicht geladen werden.'),
    });
  }
}