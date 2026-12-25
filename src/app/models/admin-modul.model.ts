
/**
 * Beschreibt die möglichen Angebotssemester eines Moduls.
 */
export type Angebotssemester =
  | 'SOMMERSEMESTER'
  | 'WINTERSEMESTER'
  | 'BEIDE';

/**
 * Beschreibt die Moduldaten aus der Admin-API.
 */
export interface AdminModul {
  id: number;
  nummer: string;
  name: string;
  semester: number;
  modulTyp: string;
  ects: number;
  studienordnungId: number;
  studienordnungKennung: string;
  angebotssemester: Angebotssemester | null;
}

/**
 * Beschreibt die Eingabedaten zum Erstellen
 * und Bearbeiten eines Moduls.
 */
export interface AdminModulRequest {
  studienordnungId: number;
  nummer: string;
  name: string;
  semester: number;
  modulTyp: string;
  ects: number;
  angebotssemester: Angebotssemester;
}

/**
 * Beschreibt die möglichen Arten von Modulvoraussetzungen.
 *
 * NV: Notwendige Voraussetzung
 * EV: Empfohlene Voraussetzung
 * LP: Leistungspunkte
 */
export type VoraussetzungTyp = 'NV' | 'EV' | 'LP';

/**
 * Beschreibt eine bestehende Modulvoraussetzung
 * aus der Admin-API.
 */
export interface AdminModulVoraussetzung {
  lpVoraussetzungId: number | null;
  modulId: number;
  voraussetzungTyp: VoraussetzungTyp;
  vorausgesetztesModulId: number | null;
  vorausgesetzteModulnummer: string | null;
  vorausgesetzterModulname: string | null;
  mindestLp: number | null;
  bisSemester: number | null;
}

/**
 * Beschreibt die Eingabedaten zum Erstellen
 * und Bearbeiten einer Modulvoraussetzung.
 */
export interface AdminModulVoraussetzungRequest {
  voraussetzungTyp: VoraussetzungTyp;
  vorausgesetztesModulId: number | null;
  mindestLp: number | null;
  bisSemester: number | null;
}
