import { TestBed } from '@angular/core/testing';
import { StatistikApiService } from '../core/services/statistik-api.service';
import { Statistik } from './statistik';

describe('Statistik', () => {
  it('markiert nur das deutlich schwächere Semester', () => {
    TestBed.configureTestingModule({
      imports: [Statistik],
      providers: [{ provide: StatistikApiService, useValue: {} }],
    });

    const komponente = TestBed.createComponent(Statistik).componentInstance;
    komponente.statistik.set({
      kohorte: 'WiSe 2025/26',
      durchschnittFortschritt: 63,
      semesterListe: [
        { semester: 1, fortschritt: 82, bestandeneKurse: 85, personen: 20 },
        { semester: 2, fortschritt: 44, bestandeneKurse: 48, personen: 18 },
      ],
    });

    expect(komponente.auffaelligeSemester()).toEqual([2]);
  });
});