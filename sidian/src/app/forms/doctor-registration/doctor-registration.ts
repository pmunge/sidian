import { Component } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl,ValidationErrors, ValidatorFn } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Auth } from '../../services/auth';
import {Router, ActivatedRoute} from '@angular/router';
import {MatSnackBar} from '@angular/material/snack-bar';



@Component({
  selector: 'app-doctor-registration',
  standalone : true,
  imports: [
    ReactiveFormsModule,
    CommonModule,
    RouterModule,
  ],
  templateUrl: './doctor-registration.html',
  styleUrl: './doctor-registration.scss'
})
export class DoctorRegistration {
  registrationForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: Auth,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar,
  

  ) {
    this.registrationForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(3)]],
      secondName: ['', [Validators.required, Validators.minLength(3)]],
      phone: ['', ],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      specialization: ['', Validators.required],
      licenseNumber: ['', Validators.required],
    }, { validators: this.passwordMatchValidator
    });
  }

  passwordMatchValidator: ValidatorFn = (control: AbstractControl) : ValidationErrors | null => {
    const formGroup = control as FormGroup;
    const password = formGroup.get('password')?.value;
    const confirmPassword = formGroup.get('confirmPassword')?.value;
  
    return password === confirmPassword? null : { mismatch: true}
  };
    
   onSubmit(){
    if (this.registrationForm.invalid){
      this.registrationForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const { confirmPassword, ...formData } = this.registrationForm.value;

    this.authService.doctorregister(formData).subscribe ({
      next : (response) => {
        this.router.navigate(['/doctor/dashboard']);
        this.isLoading = false;
        const successMessage = (response)?.message||' Registartion Successfull';
        this.snackBar.open(successMessage, 'Close', {
          duration: 3000,
          verticalPosition: 'top',
          panelClass: ['snackbar-success']
        });
      },
      error : (error) => {
        this.isLoading = false;
        this.errorMessage = error?.error?.message || 'An error occurred during registration. Please try again.';
        this.snackBar.open(this.errorMessage, 'Close', {
          duration: 3000,
          verticalPosition: 'top',
          panelClass: ['snackbar-error']
        });
      }
    });

  }

}


