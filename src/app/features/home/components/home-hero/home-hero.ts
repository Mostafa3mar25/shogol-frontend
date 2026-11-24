import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'sg-home-hero',
  imports: [RouterLink],
  templateUrl: './home-hero.html',
  styleUrl: './home-hero.scss',
})
export class HomeHero {
  protected readonly features = [
    { icon: 'bi-lightbulb', label: 'مفهوم جديد' },
    { icon: 'bi-briefcase', label: 'حرية في التعامل' },
    { icon: 'bi-clock', label: 'توفير للوقت' },
    { icon: 'bi-grid', label: 'شمولية في الخدمات' },
  ];
}
