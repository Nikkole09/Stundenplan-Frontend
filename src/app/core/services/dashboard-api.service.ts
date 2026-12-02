import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { DashboardResponse } from '../../models/dashboard.model';

/**
 * Kommuniziert mit der Dashboard-API.
 */
@Injectable({ providedIn: 'root' })
export class DashboardApiService {
  private readonly http = inject(HttpClient); //(Holt nur das Werkzeug mitdem Angular  HTTP-Anfragen schik kann.)
  private readonly apiUrl = 'http://localhost:8080/api/dashboard'; //Hier befindet sich auchdie verbindungzu Backend (adresse meines B.endp)

  getDashboard(): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(this.apiUrl);//schickt dieGetAnfrage an den b. dController
  }

  finishOnboarding(): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/onboarding`, {});//und hier für patch
  }

  /**
   * Speichert den neuen Status eines Moduls.
   *
   * Die Benutzerzuordnung übernimmt das Backend über die bestehende Anmeldung.
  */
 updateModuleStatus(moduleId: number, status: string,
  note: number | null): Observable<void> {
    const url = `${this.apiUrl}/modules/${moduleId}/status`;
    return this.http.put<void>(url, {
      status, note
    });
  }
}
