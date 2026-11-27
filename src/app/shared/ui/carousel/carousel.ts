import { Component, input } from '@angular/core';

@Component({
  selector: 'sg-carousel',
  template: `
    <div class="position-relative">
      <div #track class="sg-track" tabindex="0" role="region" [attr.aria-label]="label()">
        <ng-content />
      </div>
      <button type="button" class="sg-nav sg-prev" aria-label="السابق" (click)="scroll(track, -1)">
        <i class="bi bi-chevron-right"></i>
      </button>
      <button type="button" class="sg-nav sg-next" aria-label="التالي" (click)="scroll(track, 1)">
        <i class="bi bi-chevron-left"></i>
      </button>
    </div>
  `,
  styles: `
    :host { display: block; }
    .sg-track {
      display: flex; gap: 1rem; overflow-x: auto; scroll-snap-type: x mandatory;
      padding: .25rem .1rem .75rem; scrollbar-width: thin;
    }
    .sg-nav {
      position: absolute; top: 50%; transform: translateY(-50%);
      width: 34px; height: 34px; border: 0; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      background: rgba(255, 255, 255, .92); color: var(--sg-navy);
      box-shadow: 0 2px 8px rgba(0, 0, 0, .2);
    }
    .sg-prev { inset-inline-start: .25rem; }
    .sg-next { inset-inline-end: .25rem; }
  `,
})
export class Carousel {
  readonly label = input.required<string>();

  /** dir = 1 يعني "التالي" (بصرياً ناحية الشمال في الـ RTL) */
  protected scroll(track: HTMLElement, dir: 1 | -1): void {
    const rtl = getComputedStyle(track).direction === 'rtl';
    track.scrollBy({ left: dir * (rtl ? -1 : 1) * track.clientWidth * 0.8, behavior: 'smooth' });
  }
}