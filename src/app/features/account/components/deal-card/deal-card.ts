import { Component, input } from '@angular/core';
import { ArDays } from '../../../../shared/pipes/ar-days';
import { Avatar } from '../../../../shared/ui/avatar/avatar';
import { Flag } from '../../../../shared/ui/flag/flag';
import { DealParty } from '../../account.model';

@Component({
  selector: 'sg-deal-card',
  imports: [Avatar, Flag, ArDays],
  template: `
    <article class="sg-card p-3 mb-3">
      <h3 class="small fw-bold text-primary mb-3">{{ heading() }}</h3>

      <div class="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-3">
        <div class="flex-grow-1">
          @if (party(); as p) {
            <div class="d-flex align-items-center gap-2 mb-2">
              <sg-avatar [size]="40" [online]="p.online" />
              <div>
                <div class="small fw-bold">
                  {{ p.name }} <sg-flag class="ms-1" [code]="p.countryCode" />
                </div>
                <div class="small text-secondary">{{ p.headline }}</div>
              </div>
            </div>
          }

          <div class="small d-flex flex-wrap gap-3">
            <span>
              <i class="bi bi-file-earmark-text text-primary me-1"></i>{{ priceLabel() }}
              <strong>{{ price() }} ريال</strong>
            </span>
            <span class="text-secondary">
              <i class="bi bi-calendar3 me-1"></i>مدة التنفيذ <strong>{{ days() | arDays }}</strong>
            </span>
          </div>

          @if (note()) {
            <p class="small text-secondary mt-2 mb-0">{{ note() }}</p>
          }
        </div>

        <!-- الأزرار: أي عنصر عليه attribute اسمه actions بيظهر هنا -->
        <div class="d-flex flex-column align-items-stretch gap-2">
          <ng-content select="[actions]" />
        </div>
      </div>

      <!-- باقي المحتوى (مثلاً كارت الطلب المتداخل) -->
      <ng-content />
    </article>
  `,
})
export class DealCard {
  readonly heading = input.required<string>();
  readonly party = input<DealParty | null>(null);
  readonly price = input.required<number>();
  readonly days = input.required<number>();
  readonly note = input<string>();
  readonly priceLabel = input('قيمة العرض');
}
