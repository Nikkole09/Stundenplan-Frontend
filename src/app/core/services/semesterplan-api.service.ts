import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable, of } from "rxjs";
import { SemesterplanResponse, SemesterplanSaveRequest,
          SemesterplanPruefRequest,  SemesterplanPruefResponse } from "../../models/semesterplan.model";
import { DashboardModule } from "../../models/dashboard.model";

@Injectable({ providedIn: 'root' })

export class SemesterplanApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/api/semesterplan';

  // Lädt den personlichen Semesterplan
  getSemesterplan(): Observable<SemesterplanResponse> {
    return this.http.get<SemesterplanResponse>(this.apiUrl);
  }

  // Lädt die verfügbaren Module der eigenen Studienordnung.
  getVerfuegbareModule(): Observable<DashboardModule[]>{
    return this.http.get<DashboardModule[]>(
      `${this.apiUrl}/verfuegbare-module`
    );
  }

    // Bereitet den Zugriff auf die zukünftige Planungsprüfung vor.
  pruefeSemesterplan(
      _anfrage: SemesterplanPruefRequest
    ): Observable<SemesterplanPruefResponse | null> {
      // Die fachlichen Prüfergebnisse werden später angebunden.
      return of(null);
  }

  // Speichert die persönliche Semesterplanung
  saveSemesterplan(plan: SemesterplanSaveRequest): Observable<void> {
    return this.http.put<void>(this.apiUrl, plan);
  }

}
