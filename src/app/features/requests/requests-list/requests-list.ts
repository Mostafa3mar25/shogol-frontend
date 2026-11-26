import { Component, DestroyRef, computed, inject, resource, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { SKILL_CATEGORIES } from '../../../core/data/skills';
import { CategoryTree } from '../../../shared/ui/category-tree/category-tree';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { Pagination } from '../../../shared/ui/pagination/pagination';
import { RequestCard } from '../components/request-card/request-card';
import { parseFilters, toQueryParams } from '../request-filters';
import { RequestFilters } from '../request.model';
import { RequestsService } from '../requests-service';

@Component({
  selector: 'sg-requests-list',
  imports: [RouterLink, CategoryTree, EmptyState, Pagination, RequestCard],
  templateUrl: './requests-list.html',
})
export class RequestsList {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(RequestsService);

  protected readonly categories = SKILL_CATEGORIES;
  protected readonly filtersOpen = signal(false); // للموبايل بس

  // 1) الفلاتر = الـ URL (signal بيتحدث لوحده)
  protected readonly filters = toSignal(this.route.queryParamMap.pipe(map(parseFilters)), {
    initialValue: parseFilters(this.route.snapshot.queryParamMap),
  });

  // 2) النتائج = دالة في الفلاتر (بتعيد الجلب تلقائي لما filters() يتغير)
  protected readonly results = resource({
    params: () => this.filters(),
    loader: ({ params }) => this.service.search(params),
  });

  protected readonly items = computed(() => this.results.value()?.items ?? []);
  protected readonly total = computed(() => this.results.value()?.total ?? 0);
  protected readonly hasFilters = computed(() => {
    const f = this.filters();
    return !!(f.q || f.skills.length || f.city);
  });

  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  /** بيغيّر الـ URL بس، وباقي السلسلة بتتحرك لوحدها */
  protected update(patch: Partial<RequestFilters>): void {
    // أي فلتر جديد يرجّعنا للصفحة الأولى، إلا لو التغيير هو رقم الصفحة نفسه
    const next = 'page' in patch ? patch : { ...patch, page: 1 };

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: toQueryParams(next),
      queryParamsHandling: 'merge', // خلّي باقي الـ params زي ما هي (null بيشيل param)
    });
  }

  /** Debounce: ننتظر 300ms من آخر حرف قبل ما نحدّث الـ URL */
  protected onText(key: 'q' | 'city', value: string): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.update(key === 'q' ? { q: value } : { city: value }), 300);
  }

  protected clear(): void {
    this.router.navigate([], { relativeTo: this.route, queryParams: {} });
  }
}
