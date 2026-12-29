import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { DokumenteSeite } from './dokumente';

describe('DokumenteSeite', () => {
  let component: DokumenteSeite;
  let fixture: ComponentFixture<DokumenteSeite>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DokumenteSeite],
      providers: [provideHttpClient(), provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(DokumenteSeite);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
