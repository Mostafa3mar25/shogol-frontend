import { Component, input } from '@angular/core';

@Component({
  selector: 'sg-section-title',
  template: `
    <div [class.text-center]="center()">
      @if (eyebrow()) {
        <div class="sg-eyebrow">{{ eyebrow() }}</div>
      }
      <h2 class="sg-title">{{ title() }}</h2>
      @if (underline()) {
        <span class="sg-underline" [class.center]="center()"></span>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .sg-eyebrow {
      color: var(--sg-teal);
      font-size: 1.4rem;
    }
    .sg-title {
      color: var(--sg-navy);
      font-weight: 700;
      font-size: clamp(1.4rem, 3vw, 2rem);
      margin: 0;
    }
    .sg-underline {
      display: block;
      width: 48px;
      height: 3px;
      margin-top: 0.6rem;
      background: var(--sg-teal);
      border-radius: 2px;
    }
    .sg-underline.center {
      margin-inline: auto;
    }
  `,
})
export class SectionTitle {
  readonly title = input.required<string>();
  readonly eyebrow = input<string>();
  readonly center = input(false);
  readonly underline = input(true);
}
