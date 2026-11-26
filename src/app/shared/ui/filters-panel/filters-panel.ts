import { Component, input, output, signal } from '@angular/core';
import { SKILL_CATEGORIES } from '../../../core/data/skills';
import { ListFilters } from '../../utils/list-filters';
import { CategoryTree } from '../category-tree/category-tree';

@Component({
  selector: 'sg-filters-panel',
  imports: [CategoryTree],
  template: `
    <button
      type="button"
      class="btn btn-outline-primary btn-sm d-lg-none mb-3"
      [attr.aria-expanded]="open()"
      (click)="open.set(!open())"
    >
      <i class="bi bi-funnel me-1"></i>تصفية
    </button>

    <!-- ظاهرة دايماً على الشاشات الكبيرة، وبزرار على الموبايل -->
    <div class="sg-card p-3 d-lg-block" [class.d-none]="!open()">
      <label class="sg-label" for="f-q">{{ searchLabel() }}</label>
      <input
        #q
        id="f-q"
        type="search"
        class="form-control mb-4"
        placeholder="ابحث هنا"
        [value]="filters().q"
        (input)="textPatch.emit({ q: q.value })"
      />

      <h2 class="sg-label">الأشغال والمجالات</h2>
      <sg-category-tree
        class="d-block mb-4"
        [categories]="categories"
        [selected]="filters().skills"
        (selectedChange)="patch.emit({ skills: $event })"
      />

      <label class="sg-label" for="f-city">الموقع</label>
      <input
        #c
        id="f-city"
        class="form-control"
        placeholder="ابحث هنا"
        [value]="filters().city"
        (input)="textPatch.emit({ city: c.value })"
      />

      <ng-content />
    </div>
  `,
})
export class FiltersPanel {
  readonly filters = input.required<ListFilters>();
  readonly searchLabel = input('البحث');

  /** تغيير فوري (اختيار من الشجرة) */
  readonly patch = output<Partial<ListFilters>>();
  /** تغيير بالكتابة (الصفحة هي اللي تعمله Debounce) */
  readonly textPatch = output<Partial<ListFilters>>();

  protected readonly categories = SKILL_CATEGORIES;
  protected readonly open = signal(false);
}
