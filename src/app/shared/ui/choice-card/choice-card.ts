import { Component, input } from '@angular/core';

@Component({
  selector: 'sg-choice-card',
  template: `
    <button
      type="button"
      class="sg-choice"
      [class.selected]="selected()"
      [attr.aria-pressed]="selected()"
    >
      <i class="bi" [class]="icon()"></i>
      <span>{{ label() }}</span>
    </button>
  `,
  styles: `
    :host {
      display: block;
    }
    .sg-choice {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      padding: 1.5rem 1rem;
      background: #fff;
      color: var(--sg-navy);
      font-weight: 700;
      border: 1px solid var(--sg-border);
      border-radius: 0.75rem;
      cursor: pointer;
      transition:
        border-color 0.15s,
        box-shadow 0.15s;
    }
    .sg-choice i {
      font-size: 2.5rem;
      color: var(--sg-teal);
    }
    .sg-choice:hover,
    .sg-choice.selected {
      border-color: var(--sg-teal);
      box-shadow: 0 0 0 0.2rem rgba(30, 170, 173, 0.15);
    }
  `,
})
export class ChoiceCard {
  readonly icon = input.required<string>();
  readonly label = input.required<string>();
  readonly selected = input(false);
}
