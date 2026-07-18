import { Component , inject, PLATFORM_ID} from '@angular/core';
import { ChartData, ChartOptions, Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,BarElement, BarController, Title, Tooltip, Legend } from 'chart.js';
import { isPlatformBrowser } from '@angular/common';
import {BaseChartDirective} from 'ng2-charts';
import { CommonModule } from '@angular/common';


ChartJS.register(
  BarElement, 
  BarController,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

@Component({
  selector: 'app-patient-chart',
  standalone: true,
  imports: [BaseChartDirective, CommonModule],
  templateUrl: './patient-chart.html',
  styleUrls: ['./patient-chart.scss']
})
export class PatientChartComponent {
  private platformId = inject (PLATFORM_ID);
  isBrowser = isPlatformBrowser(this.platformId);

  lineChartData: ChartData<'line'> = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        data: [120, 150, 180, 170, 200, 230],
        label: 'Appointments',
        fill: true,
        tension: 0.4,
        borderColor: '#7e3ff2',              // main purple line
        backgroundColor: 'rgba(126, 63, 242, 0.15)', // purple gradient fill
        pointBackgroundColor: '#7e3ff2',
        pointBorderColor: '#fff',
        pointRadius: 5,
        pointHoverRadius: 7
      }
    ]
  };

  lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#2d1b69',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#7e3ff2',
        borderWidth: 1
      }
    },
    scales: {
      x: {
        ticks: { color: '#6b7280' },
        grid: { display: false }
      },
      y: {
        ticks: { color: '#6b7280' },
        grid: { color: 'rgba(126,63,242,0.05)' }
      }
    }
  };
}
