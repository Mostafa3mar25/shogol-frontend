import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface Crumb {
  label: string;
  link?: string; // من غيره = نص عادي (الصفحة الحالية)
}

@Component({
  selector: 'sg-breadcrumb',
  imports: [RouterLink],
  template: `
    <nav aria-label="مسار التنقل" class="small mb-3">
      <ol class="list-unstyled d-flex flex-wrap align-items-center m-0">
        @for (item of items(); track item.label; let last = $last) {
          <li class="d-flex align-items-center">
            @if (item.link && !last) {
              <a [routerLink]="item.link">{{ item.label }}</a>
            } @else {
              <span [attr.aria-current]="last ? 'page' : null">{{ item.label }}</span>
            }
            @if (!last) {
              <i class="bi bi-chevron-left mx-2 text-secondary" aria-hidden="true"></i>
            }
          </li>
        }
      </ol>
    </nav>
  `,
})
export class Breadcrumb {
  readonly items = input.required<Crumb[]>();
}
