import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTabsModule} from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule} from '@angular/material/chips';
import { PatientService } from '../patient-service';


@Component({
  selector: 'app-add',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CommonModule,
    RouterModule,
    MatNativeDateModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDatepickerModule,
    MatIconModule,
    MatChipsModule
  ],
  templateUrl: './add.html',
  styleUrl: './add.scss'
})
export class CreatePatient implements OnInit {
  patientForm!: FormGroup;
  activeTab = 0;
  isSubmitting = false;
  submitAttempted = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private patientService: PatientService
  ){
    this.patientForm = this.fb.group({
      identity:  this.fb.group({
        firstName: ['', [Validators.required, Validators.minLength(3)]],
        middleName: ['', [Validators.required, Validators.minLength(3)]],
        lastName: ['', [Validators.required, Validators.minLength(3)]],
        dateOfBirth: ['', [Validators.required]],
        gender: ['', [Validators.required]],
        nationalId: ['', [Validators.required, Validators.minLength(6)]],
      }),
      contact: this.fb.group({
        phonePrimary: ['', [Validators.required, Validators.minLength(10)]],
        phoneSecondary: ['', [Validators.minLength(10)]],
        email: ['', [Validators.email]],
        address: ['', [Validators.required, Validators.minLength(10)]],
        city: ['', [Validators.required, Validators.minLength(3)]],
        region: ['', [Validators.required, Validators.minLength(3)]],
        nextOfKinName: ['', [Validators.required, Validators.minLength(3)]],
        nextOfKinPhone: ['', [Validators.required, Validators.minLength(10)]],
      }),
      medicalSnapshot: this.fb.group({
        allergies: ['', [Validators.minLength(3)]],
        chronicConditions: ['', [Validators.minLength(3)]],
        currentMedications: ['', [Validators.minLength(3)]],
        specialNeeds: ['', [Validators.minLength(3)]],

      }),
    });
  }
  ngOnInit(): void {
    // Form is now initialized in constructor
  }  
  get f(){
    return this.patientForm.controls as Record<string, FormGroup>;
  }
  isTabValid(group: string): boolean{
    return this.patientForm.get(group)?.valid ?? false;
  }
  get completionPercent(): number{
    const requiredControls = [
      'identity.firstName', 'identity.lastName', 'identity.dateOfBirth',
      'identity.gender',
      'contact.phonePrimary', 'contact.address', 'contact.city',
      'contact.nextOfKinName', 'contact.nextOfKinPhone',
    ];
    const filled = requiredControls.filter(path => {
      const val = this.patientForm.get(path)?.value;
      return val !== null && val !== '';
    }).length;
    return Math.round((filled / requiredControls.length)*100);
  }
  nextTab(): void {
    if( this.activeTab <2) {
      this.activeTab++;
    }
  }
  prevTab(): void{
    if(this.activeTab >0){
      this.activeTab--;
    }
  }
  onSubmit(): void{
    this.submitAttempted = true;
    if (this.patientForm.invalid){
      if (this.f['identity'].invalid) this.activeTab = 0;
      else if (this.f['contact'].invalid) this.activeTab = 1;
      return;
    }

    this.isSubmitting = true;
    const form  = this.patientForm.value;
    const payload  = {
      identity: form.identity,
      contact: form.contact,
      medicalSnapshot: form.medicalSnapshot,
    };
    this.patientService.registerPatient(payload).subscribe({
      next: (response) =>{
        console.log('Patient registered successfully: ', response);
        this.patientForm.reset();
        this.router.navigate(['/reception/patients']);
      },
      error:(error) => {
        console.error('Failed to register patient: ', error);
      }


  });

}
}
