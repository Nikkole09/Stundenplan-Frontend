import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export interface Profil {
  name: string;
  email: string;
  rolle: string;
  profilbildUrl: string | null;
}

@Injectable({ providedIn: 'root' })
export class ProfilApiService {
  private readonly http = inject(HttpClient);

  ladeProfil() {
    return this.http.get<Profil>('http://localhost:8080/api/profil');
  }
}