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
export class HomeSteps {}
