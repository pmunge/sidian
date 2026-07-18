import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { DoctorRegistration } from './doctor-registration';

describe('DoctorRegistration', () => {
  let component: DoctorRegistration;
  let fixture: ComponentFixture<DoctorRegistration>;

  beforeEach(async () => {
    const mockAuth = jasmine.createSpyObj('Auth', ['doctorregister']);

    await TestBed.configureTestingModule({
      imports: [
        DoctorRegistration,
        RouterTestingModule,
        MatSnackBarModule,
        ReactiveFormsModule
      ],
      providers: [
        FormBuilder,
        { provide: 'Auth', useValue: mockAuth },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: {} }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DoctorRegistration);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
