import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { StatistikResponse } from '../../models/statistik.model';

/**
 * Ladet die Statistik aus dem Backend.
 *
 * @author Danusika Kirupakaran
 */

@Injectable({ providedIn: 'root' })
export class StatistikApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/api/statistik';

  // Ruft die Statistik des ausgewählten Studienjahrgangs ab.
  getStatistik(kohorte: string): Observable<StatistikResponse> {
    return this.http.get<StatistikResponse>(this.apiUrl, {
      params: { kohorte }
    });
  }
}