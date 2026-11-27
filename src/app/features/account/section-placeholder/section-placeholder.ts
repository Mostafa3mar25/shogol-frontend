import { Component, input } from '@angular/core';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';

@Component({
  selector: 'sg-section-placeholder',
  imports: [EmptyState],
  template: `
    <div class="sg-card">
      <sg-empty-state icon="bi-tools" [title]="title()" message="هذه الصفحة قيد الإنشاء" />
    </div>
  `,
})
export class SectionPlaceholder {
  /** بيجي من data: { title } في الـ Route */
  readonly title = input.required<string>();
}