import { Component, input } from '@angular/core';
import { TimeAgo } from '../../../../shared/pipes/time-ago';
import { Rating } from '../../../../shared/ui/rating/rating';
import { Review } from '../../freelancer.model';

@Component({
  selector: 'sg-review-card',
  imports: [Rating, TimeAgo],
  template: `
    <article class="sg-card p-3 h-100">
      <h3 class="small fw-bold mb-2">{{ review().title }}</h3>
      <div class="d-flex flex-wrap align-items-center gap-3 small mb-2">
        <span class="text-secondary">{{ review().rating }}</span>
        <sg-rating [value]="review().rating" mode="stars" />
        <span class="text-secondary">
          <i class="bi bi-calendar3 me-1"></i>{{ review().createdAt | timeAgo }}
        </span>
      </div>
      <p class="small text-secondary mb-0">{{ review().text }}</p>
    </article>
  `,
})
export class ReviewCard {
  readonly review = input.required<Review>();
}
