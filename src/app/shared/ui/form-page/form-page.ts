import { Component, input } from '@angular/core';

@Component({
  selector: 'sg-form-page',
  template: `
    <section class="sg-hero" [class.sg-hero--navy]="tone() === 'navy'">
      <div class="container">
        <h1 class="display-6 fw-bold mb-2">{{ title() }}</h1>
        @if (subtitle()) {
          <p class="mb-0 sg-sub">{{ subtitle() }}</p>
        }
      </div>
    </section>

    <div class="container sg-body">
      <div class="sg-card p-4 p-md-5"><ng-content /></div>
    </div>
  `,
  styles: `
    .sg-hero {
      padding: 2.5rem 0 5rem;
      color: #fff;
      background: var(--sg-teal);
    }
    .sg-hero--navy {
      background: var(--sg-navy);
    }
    .sg-sub {
      max-width: 640px;
      opacity: 0.9;
    }

    /* .container.sg-body بدل .sg-body بس: عشان نكسب على max-width بتاع Bootstrap */
    .container.sg-body {
      max-width: 820px;
      margin-top: -3rem;
      padding-bottom: 3rem;
    }
  `,
})
export class FormPage {
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
  readonly tone = input<'teal' | 'navy'>('teal');
}
