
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
}
