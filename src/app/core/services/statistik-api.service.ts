import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { StatistikResponse, ModulStatistik } from '../../models/statistik.model';

/**
 * Ladet die Statistik aus dem Backend
 *
 * @author Danusika Kirupakaran
 */

@Injectable({ providedIn: 'root' })
export class StatistikApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/api/statistik';

  // Ruft die Statistik des ausgewählten Studienjahrgangs ab
  getStatistik(kohorte: string): Observable<StatistikResponse> {
    return this.http.get<StatistikResponse>(this.apiUrl, {
      params: { kohorte }
    });
  }

  // Ladet die allgemeine Statistik als PDF herunter
  getStatistikPdf(kohorte: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/pdf`, {
      params: { kohorte },
      responseType: 'blob'
    });
  }

  // Ladet die Modulstatistik als PDF herunter
  getModulstatistikPdf(
    studienordnungId: number,
    semester?: number
  ): Observable<Blob> {

    const params: Record<string, number> = { studienordnungId };

    if (semester !== undefined) {
      params['semester'] = semester;
    }

    return this.http.get(`${this.apiUrl}/module/pdf`, {
      params,
      responseType: 'blob'
    });
  }

  // Ladet die Modulstatistik der ausgewählten Studienordnung
  getModulstatistik(
    studienordnungId: number,
    semester?: number
  ): Observable<ModulStatistik[]> {

    const params: Record<string, number> = { studienordnungId };

    if (semester !== undefined) {
      params['semester'] = semester;
    }

    return this.http.get<ModulStatistik[]>(
      `${this.apiUrl}/module`,
      { params }
    );
  }

}