import { Component } from '@angular/core';

interface Step {
  label: string;
  icon: string;
}
interface Journey {
  title: string;
  steps: Step[];
}

@Component({
  selector: 'sg-home-steps',
  templateUrl: './home-steps.html',
  styleUrl: './home-steps.scss',
})
export class HomeSteps {
  protected readonly journeys: Journey[] = [
    {
      title: 'كل اللي عليك كونك مشتغل',
      steps: [
        { label: 'اكتشف نفسك', icon: 'bi-person-badge' },
        { label: 'أبرز مهاراتك', icon: 'bi-stars' },
        { label: 'استقبل طلباتك', icon: 'bi-inbox' },
        { label: 'استلم فلوسك', icon: 'bi-cash-coin' },
      ],
    },
    {
      title: 'كل اللي عليك كونك مستخدم',
      steps: [
        { label: 'اطلب مشتغل', icon: 'bi-person-plus' },
        { label: 'اكشف سعر السوق', icon: 'bi-graph-up-arrow' },
        { label: 'اختر المناسب لك', icon: 'bi-person-check' },
        { label: 'أغلق طلبك', icon: 'bi-check-circle' },
      ],
    },
  ];
}
