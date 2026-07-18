// sidebar.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {Auth } from '../../../services/auth';
import{ filter, take } from 'rxjs/operators';
// import { MatIconModule } from '@angular/material/icon';
interface MenuItem {
  name: string;
  icon: string;
  active?: boolean;
  route?: string;
}

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.scss']
})
export class SidebarComponent implements OnInit {
  constructor(private authService: Auth) {}
  currentUser: any;
  fullName: string = '';
  specialization: string = '';
  errorMessage: string = '';
  isLoading: boolean = true;


  menuItems: MenuItem[] = [
    { name: 'Dashboard', icon:  ' fas fa-user', active: true },
    { name: 'Appointments', icon: "fas fa-calendar-alt", route: '/reception'},
    {name: 'Reception', icon:'fas fa-user', route:'/reception'},
    { name: 'Patients', icon: "fas fa-procedures", route: '/reception'},
    { name: 'Payments', icon: "fas fa-file-invoice-dollar", route: '/reception'},
    { name: 'Settings', icon: "fas fa-cog", route: '/reception' }
  ]
  

  ngOnInit(): void {
    // Small delay to ensure token is written to localStorage
    this.authService.isAuthenticated$.pipe(
      filter(isAuth => isAuth),
      take(1)
    ).subscribe(() =>{
      this.loadProfile();
    });
    setTimeout(() => {
      this.loadProfile();
    }, 100);

  }

  loadProfile(): void {
    this.isLoading = true;
    this.authService.doctorProfile().subscribe({
      next: (user) => {
        console.log('Profile loaded:', user);
        this.currentUser = user;
        this.fullName = user.fullName || '';
        this.specialization = user.specialization || '';
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error fetching profile:', error);
        this.errorMessage = error?.error?.message || 'Failed to load profile';
        this.isLoading = false;
      }
    });
  }

}