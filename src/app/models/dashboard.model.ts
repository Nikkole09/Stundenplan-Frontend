/**
 * Daten des Profilbereichs im Dashboard.
 * Der Passwort-Hash wird niemals vom Backend geliefert.
 */
export interface DashboardUser {
  id: number;
  name: string;
  email: string;
  profilbildUrl: string | null;
}

// Gesamte Antwort von GET /api/dashboard.
export interface DashboardResponse {
  user: DashboardUser;
   // Studieninformationen
  studienordnung?: string | null;
  aktuellesSemester?: string | null;

  showWelcomeBox: boolean;
  completedEcts: number | null;
  totalEcts: number | null;
  weightedAverage: number | null;
  semesters: DashboardSemester[];

  // Echte Kennzahlen aus dem Semesterplan.
  plannedSemesters: number;
  plannedModules: number;
}

export interface DashboardSemester {
  semester: number;
  modules: DashboardModule[];
}

export type ModuleStatus =
  | 'BESTANDEN'
  | 'BELEGT'
  | 'OFFEN'
  | 'DURCHGEFALLEN';

export interface DashboardModule {
  id: number;
  nummer: string;
  name: string;
  ects: number;
  semester: number;
  status: ModuleStatus;
  note: number | null;
  teile: DashboardModulePart[];// Teilmodule des Hauptmoduls.
}

// Ein Teilmodul aus der Studienordnung.
export interface DashboardModulePart {
  nummer: string;
  name: string;
}
