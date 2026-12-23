import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Daten, die zur Professorenkontoerstellung an das Backend gesendet werden
export interface ProfessorCreateRequest {
  name: string;
  email: string;
}

// Antwort des Backends nach erfolgreicher Kontoerstellung
export interface ProfessorCreateResponse {
  id: number;
  initialPassword: string;
}

/**
 * Funktion:
 * Kommuniziert mit dem Backend zur manuellen Erstellung
 * von Professorenkonten durch eine Administratorin.
 *
 * @author Nicole Eisner
 */

@Injectable({
  providedIn: 'root'
})
export class AccountCreateData {

  // Ermöglicht HTTP-Anfragen an das Backend
  private readonly http = inject(HttpClient);

  // API-Endpunkt zur Professorenkontoerstellung
  private readonly apiUrl = 'http://localhost:8080/api/admin/professors';

  // Sendet die Kontodaten an das Backend und gibt dessen Antwort zurück
  professorenkontoErstellen(
    daten: ProfessorCreateRequest
  ): Observable<ProfessorCreateResponse> {
    return this.http.post<ProfessorCreateResponse>(
      this.apiUrl,
      daten
    );
  }

}