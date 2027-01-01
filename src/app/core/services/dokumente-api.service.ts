import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

/**
 * Holt die PDF-Dokumente vom Backend.
 * Die Dokumente-Seite ruft diese Methoden auf,wenn man auf Herunterladen klickt.
 *
 * @author: Maeva Nguemezi
 */
@Injectable({ providedIn: 'root' })
export class DokumenteApiService {

  // Werkzeug, mit dem Angular Anfragen ans Backend schickt
  private readonly http = inject(HttpClient);

  // Adresse von unserem Dokumente-Controller im Backend
  private readonly apiUrl = 'http://localhost:8080/api/dokumente';

  // Lädt den Studienfortschritt als PDF-Datei.
  // responseType 'blob' heißt: Da kommt eine Datei zurück, kein Text.
  studienfortschrittPdf(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/studienfortschritt`, {
      responseType: 'blob'
    });
  }

  // Lädt den Semesterplan als PDF-Datei.
  semesterplanPdf(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/semesterplan`, {
      responseType: 'blob'
    });
  }
}
