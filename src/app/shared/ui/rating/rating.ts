import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'sg-rating',
  template: `
    @if (mode() === 'stars') {
      <span class="text-warning" [attr.aria-label]="value() + ' من 5'">
        @for (s of stars(); track $index) {
          <i class="bi" [class]="s"></i>
        }
      </span>
    } @else {
      <span class="small text-secondary d-inline-flex align-items-center gap-1">
        <i class="bi bi-star-fill text-warning"></i>{{ value() }}
        @if (count() !== undefined) {
          <span>({{ count() }})</span>
        }
      </span>
    }
  `,
})
export class Rating {
  readonly value = input.required<number>();
  readonly count = input<number>();
  readonly mode = input<'compact' | 'stars'>('compact');

  protected readonly stars = computed(() =>
    Array.from({ length: 5 }, (_, i) => {
      const v = this.value() - i;
      return v >= 1 ? 'bi-star-fill' : v >= 0.5 ? 'bi-star-half' : 'bi-star';
    }),
  );
}
