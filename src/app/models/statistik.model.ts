// hier sind die Werte von einem Semester
export interface SemesterStatistik {
  semester: number;
  fortschritt: number;
  bestandeneKurse: number;
  personen: number;
}

//hier ist die Statistik eines Studiengangs
export interface StatistikResponse {
  kohorte: string;
  durchschnittFortschritt: number;
  semesterListe: SemesterStatistik[];
}

//hier sind die Statistikdaten eines Moduls
export interface ModulStatistik {
  nummer: string;
  name: string;
  semester: number;
  anzahlBestanden: number;
  durchschnittsnote: number | null;
}