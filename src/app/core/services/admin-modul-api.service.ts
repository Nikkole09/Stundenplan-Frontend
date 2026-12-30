
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  AdminModul,
  AdminModulRequest,
  AdminModulVoraussetzung,
  AdminModulVoraussetzungRequest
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

    // ==================== Modul löschen ====================

  /**
   * Löscht ein vorhandenes Modul anhand seiner ID.
   * Das Backend überprüft vor dem Löschen,
   * ob blockierende Abhängigkeiten bestehen.
   */
  deleteModul(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

  // ==================== Voraussetzungen abrufen ====================

  /**
   * Ruft alle NV-, EV- und LP-Voraussetzungen eines Moduls ab.
   */
  getVoraussetzungen(
    modulId: number
  ): Observable<AdminModulVoraussetzung[]> {
    return this.http.get<AdminModulVoraussetzung[]>(
      `${this.apiUrl}/${modulId}/voraussetzungen`
    );
  }


  // ==================== Voraussetzung erstellen ====================

  /**
   * Erstellt eine neue Modulvoraussetzung.
   */
  createVoraussetzung(
    modulId: number,
    daten: AdminModulVoraussetzungRequest
  ): Observable<AdminModulVoraussetzung> {
    return this.http.post<AdminModulVoraussetzung>(
      `${this.apiUrl}/${modulId}/voraussetzungen`,
      daten
    );
  }


  // ==================== NV und EV bearbeiten ====================

  /**
   * Aktualisiert eine bestehende NV- oder EV-Voraussetzung.
   */
  updateModulVoraussetzung(
    modulId: number,
    vorausgesetztesModulId: number,
    daten: AdminModulVoraussetzungRequest
  ): Observable<AdminModulVoraussetzung> {
    return this.http.put<AdminModulVoraussetzung>(
      `${this.apiUrl}/${modulId}/voraussetzungen/modul/${vorausgesetztesModulId}`,
      daten
    );
  }


  // ==================== LP bearbeiten ====================

  /**
   * Aktualisiert eine bestehende LP-Voraussetzung.
   */
  updateLpVoraussetzung(
    modulId: number,
    lpVoraussetzungId: number,
    daten: AdminModulVoraussetzungRequest
  ): Observable<AdminModulVoraussetzung> {
    return this.http.put<AdminModulVoraussetzung>(
      `${this.apiUrl}/${modulId}/voraussetzungen/lp/${lpVoraussetzungId}`,
      daten
    );
  }


  // ==================== NV und EV entfernen ====================

  /**
   * Entfernt eine bestehende NV- oder EV-Voraussetzung.
   */
  deleteModulVoraussetzung(
    modulId: number,
    vorausgesetztesModulId: number
  ): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${modulId}/voraussetzungen/modul/${vorausgesetztesModulId}`
    );
  }


  // ==================== LP entfernen ====================

  /**
   * Entfernt eine bestehende LP-Voraussetzung.
   */
  deleteLpVoraussetzung(
    modulId: number,
    lpVoraussetzungId: number
  ): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${modulId}/voraussetzungen/lp/${lpVoraussetzungId}`
    );
  }

}
