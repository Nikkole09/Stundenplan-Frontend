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