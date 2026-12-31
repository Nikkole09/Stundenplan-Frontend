import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable, forkJoin, map } from "rxjs";
import { SemesterplanResponse, SemesterplanSaveRequest,
          SemesterplanPruefRequest, SemesterplanPruefResponse, BackendPlanungspruefungResponse, 
            BackendPlanungshinweis, Planungskonflikt } from "../../models/semesterplan.model";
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

  // Bereitet den Zugriff auf die zukünftige Planungsprüfung vor
  pruefeSemesterplan(
      anfrage: SemesterplanPruefRequest
    ): Observable<SemesterplanPruefResponse> {

      const plan: SemesterplanSaveRequest = {
        semester: anfrage.semester
      };
    
      const konflikte$ = this.pruefePlan(plan);
      const vorschau = anfrage.vorschau;
    
      // Ohne geöffnetes Modulsuchfenster nur den aktuellen Plan prüfen.
      if (!vorschau || !vorschau.modulIds.length) {
        return konflikte$.pipe(
          map(konflikte => ({
            konflikte,
            vorschauKonflikte: []
          }))
        );
      }
    
      // Verfügbare Module probeweise dem Zielsemester zuordnen.
      const vorschauPlan: SemesterplanSaveRequest = {
        semester: plan.semester.map(s =>
          s.semesterNr === vorschau.semesterNr
            ? {
                ...s,
                modulIds: [...s.modulIds, ...vorschau.modulIds]
              }
            : s
        )
      };
    
      const vorschauIds = new Set(vorschau.modulIds);
    
      // Tatsächliche Planung und Vorschau getrennt überprüfen.
      return forkJoin({
        konflikte: konflikte$,
    
        vorschauKonflikte: this.pruefePlan(vorschauPlan).pipe(
          map(konflikte => konflikte.filter(k =>
            k.semesterNr === vorschau.semesterNr &&
            vorschauIds.has(k.modulId)
          ))
        )
      });
    }

    // Ruft die fachliche Planungsprüfung im Backend auf.
private pruefePlan(
  plan: SemesterplanSaveRequest
): Observable<Planungskonflikt[]> {

  return this.http.post<BackendPlanungspruefungResponse>(
    `${this.apiUrl}/pruefen`,
    plan
  ).pipe(
    map(antwort => this.gruppiereHinweise(antwort.hinweise))
  );
}

// Überträgt die Backend-Hinweise in das Frontend-Datenmodell.
private gruppiereHinweise(
  hinweise: BackendPlanungshinweis[]
): Planungskonflikt[] {

  const konflikte = new Map<string, Planungskonflikt>();

  for (const hinweis of hinweise) {
    const schluessel = `${hinweis.semesterNr}-${hinweis.modulId}`;

    const konflikt: Planungskonflikt =
      konflikte.get(schluessel) ?? {
        semesterNr: hinweis.semesterNr,
        modulId: hinweis.modulId,
        hinweise: []
      };

    konflikt.hinweise.push({
      typ: hinweis.typ === 'LP'
        ? 'LP_VORAUSSETZUNG'
        : hinweis.typ,

      beschreibung: hinweis.begruendung
    });

    konflikte.set(schluessel, konflikt);
  }

  return [...konflikte.values()];
}

  // Speichert die persönliche Semesterplanung
  saveSemesterplan(plan: SemesterplanSaveRequest): Observable<void> {
    return this.http.put<void>(this.apiUrl, plan);
  }

}
