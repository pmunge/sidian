import { Component } from '@angular/core';
import { Input } from '@angular/core';

@Component({
  selector: 'app-stats-card',
  standalone: true,
  imports: [ ],
  templateUrl: './stats-card.html',
  styleUrl: './stats-card.scss'
})
export class StatsCard {
  @Input() title!: string;
  @Input() count!: string | number;

}
