import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SKILL_BY_ID } from '../../../../core/data/skills';
import { Flag } from '../../../../shared/ui/flag/flag';
import { Rating } from '../../../../shared/ui/rating/rating';
import { FreelancerItem } from '../../freelancer.model';

@Component({
  selector: 'sg-freelancer-card',
  imports: [RouterLink, Flag, Rating],
  template: `
    <article class="sg-card p-3 mb-3">
      <div class="d-flex gap-3">
        <a
          [routerLink]="['/freelancers', freelancer().id]"
          class="sg-avatar"
          [attr.aria-label]="'الملف الشخصي لـ ' + freelancer().name"
        >
          @if (freelancer().avatar; as src) {
            <img [src]="src" alt="" />
          } @else {
            <i class="bi bi-person-fill"></i>
          }
          @if (freelancer().online) {
            <span class="sg-online"><span class="visually-hidden">متصل الآن</span></span>
          }
        </a>

        <div class="sg-body flex-grow-1">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <div>
              <h3 class="h6 fw-bold mb-0">
                <a
                  [routerLink]="['/freelancers', freelancer().id]"
                  class="text-reset text-decoration-none"
                >
                  {{ freelancer().name }}
                </a>
                <sg-flag class="ms-1" [code]="freelancer().countryCode" />
              </h3>
              <div class="small text-secondary">{{ freelancer().headline }}</div>
            </div>

            <div class="d-flex align-items-center gap-2 text-nowrap" title="اكتمال الملف الشخصي">
              <span class="small fw-semibold">{{ freelancer().completion }}%</span>
              <div
                class="progress sg-progress"
                role="progressbar"
                aria-label="اكتمال الملف الشخصي"
                aria-valuemin="0"
                aria-valuemax="100"
                [attr.aria-valuenow]="freelancer().completion"
              >
                <div class="progress-bar" [style.width.%]="freelancer().completion"></div>
              </div>
            </div>
          </div>

          <p class="small text-secondary sg-clamp my-2">{{ freelancer().description }}</p>

          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 small">
            <span class="text-secondary">{{ skills() }}</span>
            <span class="d-flex align-items-center gap-3">
              <sg-rating [value]="freelancer().rating" [count]="freelancer().reviews" />
              <span class="text-primary">
                <i class="bi bi-geo-alt-fill me-1"></i>{{ freelancer().country }}،
                {{ freelancer().city }}
              </span>
            </span>
          </div>
        </div>
      </div>
    </article>
  `,
  styles: `
    .sg-avatar {
      position: relative;
      flex-shrink: 0;
      width: 64px;
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #e9edf1;
      color: var(--sg-muted);
      border-radius: 0.6rem;
      font-size: 2rem;
      text-decoration: none;
    }
    .sg-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 0.6rem;
    }

    .sg-online {
      position: absolute;
      bottom: -3px;
      inset-inline-end: -3px;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: #2fb344;
      border: 2px solid #fff;
    }

    .sg-body {
      min-width: 0;
    } /* من غيرها النص الطويل بيكسر الـ Flex */

    .sg-progress {
      --bs-progress-bar-bg: var(--sg-teal);
      width: 90px;
      height: 8px;
    }

    .sg-clamp {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `,
})
export class FreelancerCard {
  readonly freelancer = input.required<FreelancerItem>();

  protected readonly skills = computed(
    () =>
      this.freelancer()
        .skillIds.map((id) => SKILL_BY_ID.get(id)?.name)
        .filter((name): name is string => !!name)
        .join('، '), // الفاصلة العربية
  );
}
