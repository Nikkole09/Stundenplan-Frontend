import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotenspiegelImportDialog } from './notenspiegel-import-dialog';

describe('NotenspiegelImportDialog', () => {
  let component: NotenspiegelImportDialog;
  let fixture: ComponentFixture<NotenspiegelImportDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotenspiegelImportDialog],
    }).compileComponents();

    fixture = TestBed.createComponent(NotenspiegelImportDialog);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
