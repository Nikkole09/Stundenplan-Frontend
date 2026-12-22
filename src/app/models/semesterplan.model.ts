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
