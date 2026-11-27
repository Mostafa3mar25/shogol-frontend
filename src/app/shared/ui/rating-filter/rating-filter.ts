import { Component, model } from '@angular/core';

@Component({
  selector: 'sg-rating-filter',
  template: `
    <div class="d-flex gap-1" role="group" aria-label="تصفية حسب التقييم">
      @for (n of stars; track n) {
        <button
          type="button"
          class="sg-star"
          [class.on]="n <= value()"
          [attr.aria-label]="'تقييم ' + n + ' من 5 فأكثر'"
          [attr.aria-pressed]="n === value()"
          (click)="pick(n)"
        >
          <i class="bi" [class]="n <= value() ? 'bi-star-fill' : 'bi-star'"></i>
        </button>
      }
    </div>

    @if (value() > 0) {
      <div class="small text-secondary mt-1">
        {{ value() }} من 5 فأكثر
        <button type="button" class="btn btn-link btn-sm p-0 ms-2" (click)="value.set(0)">
          مسح
        </button>
      </div>
    }
  `,
  styles: `
    .sg-star {
      border: 0;
      background: transparent;
      padding: 0.1rem;
      line-height: 1;
      font-size: 1.35rem;
      color: #c5ccd3;
    }
    .sg-star.on {
      color: var(--sg-yellow, #fcbf29);
    }
  `,
})
export class RatingFilter {
  /** التقييم الأدنى (0 = بدون فلتر). two-way: [(value)] أو [value] + (valueChange) */
  readonly value = model(0);

  protected readonly stars = [1, 2, 3, 4, 5];

  protected pick(n: number): void {
    this.value.set(this.value() === n ? 0 : n); // ضغطة تانية على نفس النجمة = إلغاء
  }
}
