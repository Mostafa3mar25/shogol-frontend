import { Component, computed, input, output } from '@angular/core';
import { TimeAgo } from '../../../../shared/pipes/time-ago';
import { Flag } from '../../../../shared/ui/flag/flag';
import { Rating } from '../../../../shared/ui/rating/rating';
import { Offer } from '../../request.model';

@Component({
  selector: 'sg-offer-card',
  imports: [Flag, Rating, TimeAgo],
  template: `
    <article class="sg-card p-3 mb-3">
      <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
        <div class="d-flex align-items-center gap-2">
          <span class="sg-avatar-sm"><i class="bi bi-person-fill"></i></span>
          <div>
            <div class="small fw-bold">
              {{ offer().freelancerName }}
              <sg-flag class="ms-1" [code]="offer().countryCode" />
            </div>
            <div class="small text-secondary">{{ offer().headline }}</div>
          </div>
        </div>

        <div class="d-flex flex-column align-items-end gap-1">
          @if (offer().reviews > 0) {
            <sg-rating [value]="offer().rating" [count]="offer().reviews" />
          }
          @if (offer().status !== 'pending') {
            <span class="badge"
                  [class]="offer().status === 'accepted'
                    ? 'bg-success-subtle text-success'
                    : 'bg-secondary-subtle text-secondary'">
              {{ offer().status === 'accepted' ? 'مقبول' : 'مرفوض' }}
            </span>
          }
        </div>
      </div>

      <!-- السعر والمدة: لصاحب الطلب بس (الصفحة هي اللي تقرر) -->
      @if (showPrice()) {
        <div class="sg-terms d-flex flex-wrap align-items-center gap-4 mb-2">
          <div>
            <small class="text-secondary d-block">القيمة المعروضة</small>
            <strong>{{ offer().price }} ريال</strong>
          </div>
          <div>
            <small class="text-secondary d-block">مدة التنفيذ</small>
            <strong>{{ days() }}</strong>
          </div>

          @if (canDecide() && offer().status === 'pending') {
            <div class="ms-auto d-flex gap-2">
              <button type="button" class="btn btn-light btn-sm px-3" [disabled]="busy()"
                      (click)="decided.emit('rejected')">رفض</button>
              <button type="button" class="btn btn-primary btn-sm px-3" [disabled]="busy()"
                      (click)="decided.emit('accepted')">قبول</button>
            </div>
          }
        </div>
      }

      <p class="small mb-2">{{ offer().message }}</p>
      <div class="small text-secondary">
        <i class="bi bi-calendar3 me-1"></i>{{ offer().createdAt | timeAgo }}
      </div>
    </article>
  `,
  styles: `
    .sg-avatar-sm {
      width: 36px; height: 36px; flex-shrink: 0; border-radius: 50%;
      background: #dfe5ea; color: var(--sg-muted);
      display: inline-flex; align-items: center; justify-content: center;
    }
    .sg-terms { background: var(--sg-bg); border-radius: .6rem; padding: .6rem .9rem; }
  `,
})
export class OfferCard {
  readonly offer = input.required<Offer>();
  readonly showPrice = input(false);
  readonly canDecide = input(false);
  readonly busy = input(false);

  readonly decided = output<'accepted' | 'rejected'>();

  /** يوم، يومين، 5 أيام، 11 يوماً (نفس قواعد العدد في العربي اللي في الـ Pipe) */
  protected readonly days = computed(() => {
    const n = this.offer().durationDays;
    return n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? `${n} أيام` : `${n} يوماً`;
  });
}