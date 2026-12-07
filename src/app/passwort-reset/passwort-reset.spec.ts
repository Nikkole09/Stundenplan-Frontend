import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PasswortReset } from './passwort-reset';

describe('PasswortReset', () => {
  let component: PasswortReset;
  let fixture: ComponentFixture<PasswortReset>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PasswortReset],
    }).compileComponents();

    fixture = TestBed.createComponent(PasswortReset);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
