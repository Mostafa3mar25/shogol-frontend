import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TimeAgo } from '../../../../shared/pipes/time-ago';
import { RequestItem } from '../../request.model';

@Component({
  selector: 'sg-request-card',
  imports: [RouterLink, TimeAgo],
  template: `
    <div>
      <ng-content />

      <article class="sg-card p-3 mb-3">
        <div class="d-flex justify-content-between gap-3 mb-1">
          <h3 class="h6 fw-bold mb-0">
            <a [routerLink]="['/requests', request().id]" class="text-reset text-decoration-none">
              {{ request().title }}
            </a>
          </h3>
          <span class="small text-primary text-nowrap">
            <i class="bi bi-chat-square-text me-1"></i>{{ request().offersCount }} عروض
          </span>
        </div>

        <p class="small text-secondary sg-clamp mb-2">{{ request().description }}</p>

        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div class="d-flex flex-wrap gap-2">
            @for (t of request().tags; track t) {
              <span class="sg-chip">{{ t }}</span>
            }
          </div>
          <div class="d-flex gap-3 small text-primary">
            @if (request().budget > 0) {
              <span><i class="bi bi-cash me-1"></i>{{ request().budget }} ريال</span>
            }
            <span><i class="bi bi-calendar3 me-1"></i>{{ request().createdAt | timeAgo }}</span>
          </div>
        </div>
      </article>
    </div>
  `,
  styles: `
    .sg-clamp {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `,
})
export class RequestCard {
  readonly request = input.required<RequestItem>();
}
