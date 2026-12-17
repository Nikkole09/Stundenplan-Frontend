import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminModul } from '../../models/admin-modul.model';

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

  /**
   * Ruft alle vorhandenen Module aus dem Backend ab.
   */
  getModule(): Observable<AdminModul[]> {
    return this.http.get<AdminModul[]>(this.apiUrl);
  }
}