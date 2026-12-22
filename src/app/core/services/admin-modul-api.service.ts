
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  AdminModul,
  AdminModulRequest
} from '../../models/admin-modul.model';

/**
 * Kommuniziert mit der API zur administrativen Modulverwaltung.
 */
@Injectable({
  providedIn: 'root'
})
export class AdminModulApiService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://localhost:8080/api/admin/modules';


  // ==================== Module abrufen ====================

  /**
   * Ruft alle vorhandenen Module aus dem Backend ab.
   */
  getModule(): Observable<AdminModul[]> {
    return this.http.get<AdminModul[]>(this.apiUrl);
  }


  // ==================== Modul erstellen ====================

  /**
   * Sendet die Daten eines neuen Moduls an das Backend.
   * Das erstellte Modul wird als Antwort zurückgegeben.
   */
  createModul(daten: AdminModulRequest): Observable<AdminModul> {
    return this.http.post<AdminModul>(
      this.apiUrl,
      daten
    );
  }


  // ==================== Modul bearbeiten ====================

  /**
   * Aktualisiert ein vorhandenes Modul anhand seiner ID.
   * Das bearbeitete Modul wird als Antwort zurückgegeben.
   */
  updateModul(
    id: number,
    daten: AdminModulRequest
  ): Observable<AdminModul> {
    return this.http.put<AdminModul>(
      `${this.apiUrl}/${id}`,
      daten
    );
  }

}
