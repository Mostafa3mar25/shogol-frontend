import { Component, input } from '@angular/core';

@Component({
  selector: 'sg-empty-state',
  template: `
    <div class="text-center py-5 px-3">
      <i class="bi fs-1 text-secondary" [class]="icon()"></i>
      <h2 class="h6 fw-bold mt-3">{{ title() }}</h2>
      @if (message()) {
        <p class="text-secondary small mb-3">{{ message() }}</p>
      }
      <ng-content />
    </div>
  `,
})
export class EmptyState {
  readonly icon = input('bi-inbox');
  readonly title = input.required<string>();
  readonly message = input<string>();
}
