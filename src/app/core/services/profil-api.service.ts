import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Subject, tap } from 'rxjs';

//diese Daten werden auf der Profilseite angezeigt
export interface Profil {
  name: string;
  email: string;
  rolle: string;
  profilbildUrl: string | null;
  stupo: string | null;
  studienjahrgang: string | null;
}

@Injectable({ providedIn: 'root' })
export class ProfilApiService {
  private readonly http = inject(HttpClient);

  private readonly bildGeaendert = new Subject<void>();
  readonly bildGeaendert$ = this.bildGeaendert.asObservable();

  // ladet das eigene Profil
  ladeProfil() {
    return this.http.get<Profil>('http://localhost:8080/api/profil');
  }

  // ladet das eigene Profilbild
  ladeProfilbild() {
    return this.http.get('http://localhost:8080/api/profil/bild', {
      responseType: 'blob'
    });
  }

  // hier wird das alte bild ersetzt oder man ladet ein neues Profilbild hoch
  speichereProfilbild(bild: File) {
    const formData = new FormData();
    formData.append('bild', bild);

    return this.http.put<void>(
      'http://localhost:8080/api/profil/bild',
      formData
    ).pipe(
      tap(() => this.bildGeaendert.next())
    );
  }

  // löscht das Profilbild
  entferneProfilbild() {
    return this.http.delete<void>('http://localhost:8080/api/profil/bild'
    ).pipe(
      tap(() => this.bildGeaendert.next())
    );
  }
  // Passwörter werden an das Backend geschickt
  passwortAendern(
    aktuellesPasswort: string,
    neuesPasswort: string,
    passwortBestaetigung: string
  ) {
    return this.http.put<void>(
      'http://localhost:8080/api/profil/passwort',
      {
        aktuellesPasswort,
        neuesPasswort,
        passwortBestaetigung
      }
    );
  }

  nameAendern(name: string) {
    return this.http.put<void>(
      'http://localhost:8080/api/profil/name',
      { name }
    );
  }
}
