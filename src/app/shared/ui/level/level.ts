import { Component, computed, input, model } from '@angular/core';

@Component({
  selector: 'sg-level',
  template: `
    @if (editable()) {
      <span class="sg-level" role="group" [attr.aria-label]="label()">
        @for (i of boxes(); track i) {
          <button
            type="button"
            class="sg-box"
            [class.on]="i <= value()"
            [attr.aria-label]="'المستوى ' + i + ' من ' + max()"
            [attr.aria-pressed]="i === value()"
            (click)="value.set(i)"
          ></button>
        }
      </span>
    } @else {
      <span
        class="sg-level"
        role="img"
        [attr.aria-label]="label() + ': ' + value() + ' من ' + max()"
      >
        @for (i of boxes(); track i) {
          <span class="sg-box" [class.on]="i <= value()"></span>
        }
      </span>
    }
  `,
  styles: `
    .sg-level {
      display: inline-flex;
      gap: 4px;
    }
    .sg-box {
      width: 18px;
      height: 12px;
      padding: 0;
      border: 0;
      border-radius: 2px;
      background: #d5dbe1;
    }
    .sg-box.on {
      background: var(--sg-teal);
    }
  `,
})
export class Level {
  readonly value = model(0);
  readonly max = input(5);
  readonly editable = input(false);
  readonly label = input('الكفاءة');

  protected readonly boxes = computed(() => Array.from({ length: this.max() }, (_, i) => i + 1));
}
