import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatsCard } from '../stats-card/stats-card';
import { PatientChartComponent } from '../patient-chart/patient-chart';
import { SidebarComponent} from '../sidebar/sidebar';
import { Auth } from '../../../services/auth';
//import { AppointmentsTableComponent } from '../appointments-table/appointments-table.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    StatsCard,
    PatientChartComponent,
    SidebarComponent,
    //AppointmentsTableComponent
  ],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})
export class DashboardComponent {

  constructor(private authService: Auth) {}

  currentUser: any;


  OnLoading(){
    this.authService.doctorProfile().subscribe({
      next: (user) => {
        this.currentUser = user;
      },
      error: (error) => {
        console.error('Error fetching profile:', error);
      }
    });
}
}
