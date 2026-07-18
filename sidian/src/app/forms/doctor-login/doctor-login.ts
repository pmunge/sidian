import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router , RouterModule } from '@angular/router';
import { Auth } from '../../services/auth';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-doctor-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule
  ],
  templateUrl: './doctor-login.html',
  styleUrl: './doctor-login.scss'
})
export class DoctorLogin implements OnInit {
  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  showPassword = false;
  showForm = false;
  statusMessages = ['initializing...', 'Loading assets...', 'Almost there...'];
  currentStatus = this.statusMessages[0];
  private msgIndex = 0;

  constructor(
    private fb: FormBuilder,
    private authService: Auth,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }
  ngOnInit(): void{
    const msgInterval = setInterval(()=>{
      this.msgIndex = (this.msgIndex + 1)% this.statusMessages.length;
      this.currentStatus = this.statusMessages[this.msgIndex];
    }, 900);
    setTimeout(() =>{
      clearInterval(msgInterval);
      this.isLoading = false;

      setTimeout(() =>{
        this.showForm = true;
      }, 400);
    }, 2800);
  }

  onSubmit(): void {
    if(this.loginForm.valid){
      this.isLoading = true;
      this.errorMessage = '';

      this.authService.doctorlogin(this.loginForm.value).subscribe({
        next: (response) => {
          console.log('Full login response:', response);
            this.router.navigate(['/dashboard']);
            this.isLoading = false;

            const successMessage = response?.message || 'Login Successful';
            this.snackBar.open(successMessage, 'Close', {
              duration: 3000,
              verticalPosition: 'top',
            });
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error?.error?.message || 'Login failed. Please try again.';

          const errorMessage = error?.error?.message || 'Login failed. Please try again.';
          this.snackBar.open(errorMessage, 'Close', {
            duration: 3000,
            verticalPosition: 'top',
          });
        }
        
      });
    } else {
      this.loginForm.markAllAsTouched();
    }
  }
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

}
