import { Component, computed, input } from '@angular/core';
import { Breadcrumb, Crumb } from '../breadcrumb/breadcrumb';

@Component({
  selector: 'sg-static-page',
  imports: [Breadcrumb],
  template: `
    <div class="container py-4">
      <sg-breadcrumb [items]="crumbs()" />
      <h1 class="h4 fw-bold mb-4">{{ title() }}</h1>
      <div class="sg-card p-4 p-md-5"><ng-content /></div>
    </div>
  `,
})
export class StaticPage {
  readonly title = input.required<string>();

  protected readonly crumbs = computed<Crumb[]>(() => [
    { label: 'الرئيسية', link: '/' },
    { label: this.title() },
  ]);
}
