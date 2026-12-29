import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Dokumente } from './dokumente';

describe('Dokumente', () => {
  let component: Dokumente;
  let fixture: ComponentFixture<Dokumente>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dokumente],
    }).compileComponents();

    fixture = TestBed.createComponent(Dokumente);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
