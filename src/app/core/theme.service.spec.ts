import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {

  let service: ThemeService;

  const storageKey = 'darstellungsModus';

  beforeEach(() => {
    localStorage.removeItem(storageKey);
    document.documentElement.classList.remove('dark-mode');

    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
    document.documentElement.classList.remove('dark-mode');
  });

  it('soll den Service erfolgreich erstellen', () => {
    service = TestBed.inject(ThemeService);

    expect(service).toBeTruthy();
  });

  it('soll standardmäßig den Light-Modus verwenden', () => {
    service = TestBed.inject(ThemeService);

    expect(service.modus()).toBe('light');
    expect(
      document.documentElement.classList.contains('dark-mode')
    ).toBe(false);
  });

  it('soll vom Light-Modus zum Dark-Modus wechseln', () => {
    service = TestBed.inject(ThemeService);

    service.setzeModus('dark');

    expect(service.modus()).toBe('dark');
    expect(
      document.documentElement.classList.contains('dark-mode')
    ).toBe(true);
  });

  it('soll vom Dark-Modus zum Light-Modus wechseln', () => {
    service = TestBed.inject(ThemeService);

    service.setzeModus('dark');
    service.setzeModus('light');

    expect(service.modus()).toBe('light');
    expect(
      document.documentElement.classList.contains('dark-mode')
    ).toBe(false);
  });

  it('soll den Dark-Modus im Local Storage speichern', () => {
    service = TestBed.inject(ThemeService);

    service.setzeModus('dark');

    expect(localStorage.getItem(storageKey)).toBe('dark');
  });

  it('soll den Light-Modus im Local Storage speichern', () => {
    service = TestBed.inject(ThemeService);

    service.setzeModus('dark');
    service.setzeModus('light');

    expect(localStorage.getItem(storageKey)).toBe('light');
  });

  it('soll den gespeicherten Dark-Modus wiederherstellen', () => {
    localStorage.setItem(storageKey, 'dark');

    service = TestBed.inject(ThemeService);

    expect(service.modus()).toBe('dark');
    expect(
      document.documentElement.classList.contains('dark-mode')
    ).toBe(true);
  });

  it('soll den gespeicherten Light-Modus wiederherstellen', () => {
    localStorage.setItem(storageKey, 'light');

    service = TestBed.inject(ThemeService);

    expect(service.modus()).toBe('light');
    expect(
      document.documentElement.classList.contains('dark-mode')
    ).toBe(false);
  });

  it('soll bei einer ungültigen Einstellung den Light-Modus verwenden', () => {
    localStorage.setItem(storageKey, 'ungueltig');

    service = TestBed.inject(ThemeService);

    expect(service.modus()).toBe('light');
    expect(
      document.documentElement.classList.contains('dark-mode')
    ).toBe(false);
  });

});