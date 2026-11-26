import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'sg-pagination',
  template: `
    @if (pages() > 1) {
      <nav aria-label="التنقل بين الصفحات">
        <ul class="pagination justify-content-center mb-0">
          <li class="page-item" [class.disabled]="page() === 1">
            <button
              type="button"
              class="page-link"
              aria-label="الصفحة السابقة"
              [disabled]="page() === 1"
              (click)="go(page() - 1)"
            >
              <i class="bi bi-chevron-right"></i>
            </button>
          </li>

          @for (it of items(); track $index) {
            @if (it === '…') {
              <li class="page-item disabled"><span class="page-link">…</span></li>
            } @else {
              <li class="page-item" [class.active]="it === page()">
                <button
                  type="button"
                  class="page-link"
                  [attr.aria-current]="it === page() ? 'page' : null"
                  (click)="go(it)"
                >
                  {{ it }}
                </button>
              </li>
            }
          }

          <li class="page-item" [class.disabled]="page() === pages()">
            <button
              type="button"
              class="page-link"
              aria-label="الصفحة التالية"
              [disabled]="page() === pages()"
              (click)="go(page() + 1)"
            >
              <i class="bi bi-chevron-left"></i>
            </button>
          </li>
        </ul>
      </nav>
    }
  `,
  styles: `
    .active .page-link {
      background: var(--sg-teal);
      border-color: var(--sg-teal);
      color: #fff;
    }
    .page-link {
      color: var(--sg-navy);
    }
  `,
})
export class Pagination {
  readonly page = input.required<number>();
  readonly total = input.required<number>();
  readonly pageSize = input(10);
  readonly pageChange = output<number>();

  protected readonly pages = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize())));

  /** مثال: [1, '…', 4, 5, 6, '…', 12] */
  protected readonly items = computed<(number | '…')[]>(() => {
    const last = this.pages();
    const cur = this.page();

    // Set بيشيل التكرار (لو الصفحة الحالية = 1 مثلاً)
    const wanted = new Set([1, last, cur - 1, cur, cur + 1]);
    const nums = [...wanted].filter((n) => n >= 1 && n <= last).sort((a, b) => a - b);

    const out: (number | '…')[] = [];
    nums.forEach((n, i) => {
      if (i > 0 && n - nums[i - 1] > 1) out.push('…'); // فيه فجوة، حط ثلاث نقاط
      out.push(n);
    });
    return out;
  });

  protected go(p: number | '…'): void {
    if (typeof p !== 'number' || p === this.page() || p < 1 || p > this.pages()) return;
    this.pageChange.emit(p);
  }
}
