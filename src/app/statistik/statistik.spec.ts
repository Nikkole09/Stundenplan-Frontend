import { TestBed } from '@angular/core/testing';
import { StatistikApiService } from '../core/services/statistik-api.service';
import { Statistik } from './statistik';
import { AuthService } from '../core/auth/auth.service';
import { of, throwError } from 'rxjs';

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
  it('zeigt beide PDF-Buttons für Professor:innen an', () => {

    // Professorenkonto wird angemeldet
    const authService = {
      isLoggedIn: () => true,
      hasRole: (rolle: string) => rolle === 'ROLE_PROF'
    };

    // Testdaten für beide Statistiken
    const statistikApi = {
      getStatistik: () => of({
        kohorte: 'WiSe 2025/26',
        durchschnittFortschritt: 80,
        semesterListe: []
      }),
      getModulstatistik: () => of([])
    };

    TestBed.configureTestingModule({
      imports: [Statistik],
      providers: [
        { provide: StatistikApiService, useValue: statistikApi },
        { provide: AuthService, useValue: authService }
      ]
    });

    // Statistikseite wird geladen
    const fixture = TestBed.createComponent(Statistik);
    fixture.detectChanges();

    // Prüft ob beide PDF-Buttons angezeigt werden
    const buttons = fixture.nativeElement.querySelectorAll('.pdf-button');

    expect(buttons.length).toBe(2);
  });
  it('zeigt Studierenden keine PDF-Buttons an', () => {

    // Studentenkonto wird angemeldet
    const authService = {
      isLoggedIn: () => true,
      hasRole: (rolle: string) => rolle === 'ROLE_STUDENT'
    };

    // Testdaten erstellen
    const statistikApi = {
      getStatistik: () => of({
        kohorte: 'WiSe 2025/26',
        durchschnittFortschritt: 80,
        semesterListe: []
      })
    };

    TestBed.configureTestingModule({
      imports: [Statistik],
      providers: [
        { provide: StatistikApiService, useValue: statistikApi },
        { provide: AuthService, useValue: authService }
      ]
    });

    // Statistikseite laden
    const fixture = TestBed.createComponent(Statistik);
    fixture.detectChanges();

    // Prüft ob keine PDF-Buttons angezeigt werden
    const buttons = fixture.nativeElement.querySelectorAll('.pdf-button');

    expect(buttons.length).toBe(0);
  });
  it('zeigt einen Fehler beim PDF-Download an', () => {

    // Als Professor angemeldet
    const authService = {
      isLoggedIn: () => true,
      hasRole: (rolle: string) => rolle === 'ROLE_PROF'
    };

    // Testdaten
    const statistikApi = {
      getStatistik: () => of({
        kohorte: 'WiSe 2025/26',
        durchschnittFortschritt: 80,
        semesterListe: []
      }),
      getModulstatistik: () => of([]),
      getStatistikPdf: () => throwError(() => new Error())
    };

    TestBed.configureTestingModule({
      imports: [Statistik],
      providers: [
        { provide: StatistikApiService, useValue: statistikApi },
        { provide: AuthService, useValue: authService }
      ]
    });

    // Seite laden
    const fixture = TestBed.createComponent(Statistik);
    fixture.detectChanges();

    // PDF-Button anklicken
    fixture.nativeElement.querySelector('.pdf-button').click();
    fixture.detectChanges();

    // Fehlermeldung prüfen
    const fehler = fixture.nativeElement.querySelector('.pdf-fehler');

    expect(fehler.textContent.trim()).toBe('PDF konnte nicht erstellt werden!');
  });
});