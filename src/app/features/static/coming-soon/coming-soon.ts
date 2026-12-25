import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { StaticPage } from '../../../shared/ui/static-page/static-page';

@Component({
  selector: 'sg-coming-soon',
  imports: [RouterLink, EmptyState, StaticPage],
  template: `
    <sg-static-page [title]="title()">
      <sg-empty-state icon="bi-tools" title="هذه الصفحة قيد الإنشاء" message="سنوفرها قريباً">
        <a routerLink="/" class="btn btn-primary btn-sm">العودة للرئيسية</a>
      </sg-empty-state>
    </sg-static-page>
  `,
})
export class ComingSoonPage {
  /** من data: { title } في الـ Route */
  readonly title = input.required<string>();
}
