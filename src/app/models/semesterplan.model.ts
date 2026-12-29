import {DashboardModule, DashboardUser} from "./dashboard.model";

export interface SemesterplanSemester {
  semesterNr: number;
  zeitraum: string;
  modules: DashboardModule[];
}

export interface SemesterplanResponse {
  user: DashboardUser;
  studienordnung: string;
  studienbeginn: string;
  totalEcts: number | null;
  semester: SemesterplanSemester[];
}

// Beim Speichern weden nur die Planungsdaten übertragen.
export interface SemesterplanSaveRequest {
  semester: {
    semesterNr: number;
    modulIds: number[];
  }[];
}

// Mögliche Arten von Planungshinweisen.
export type PlanungshinweisTyp =
  | 'NV'
  | 'EV'
  | 'LP_VORAUSSETZUNG'
  | 'ANGEBOTSSEMESTER';

// Einzelner Planungshinweis mit Begründung.
export interface Planungshinweis {
  typ: PlanungshinweisTyp;
  beschreibung: string;
}

// Planungskonflikte eines Moduls im jeweiligen Semester.
export interface Planungskonflikt {
  semesterNr: number;
  modulId: number;
  hinweise: Planungshinweis[];
}

// Aktueller Semesterplan für die Planungsprüfung.
export interface SemesterplanPruefRequest
  extends SemesterplanSaveRequest {

  vorschau: {
    semesterNr: number;
    modulIds: number[];
  } | null;
}

// Ergebnisse für eingeplante und auswählbare Module.
export interface SemesterplanPruefResponse {
  konflikte: Planungskonflikt[];
  vorschauKonflikte: Planungskonflikt[];
}

// Verständliche Bezeichnungen für die Benutzeroberfläche.
export function planungshinweisBezeichnung(
  typ: PlanungshinweisTyp
): string {
  switch (typ) {
    case 'LP_VORAUSSETZUNG':
      return 'LP-Voraussetzung';

    case 'ANGEBOTSSEMESTER':
      return 'Angebot';

    default:
      return typ;
  }
}