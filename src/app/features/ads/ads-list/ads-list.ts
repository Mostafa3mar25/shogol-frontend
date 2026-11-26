import { Component, computed, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdsService } from '../../../core/services/ads-service';
import { AdCard } from '../../../shared/ui/ad-card/ad-card';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { FiltersPanel } from '../../../shared/ui/filters-panel/filters-panel';
import { Pagination } from '../../../shared/ui/pagination/pagination';
import {
  hasActiveFilters,
  listFiltersToParams,
  parseListFilters,
} from '../../../shared/utils/list-filters';
import { urlFilters } from '../../../shared/utils/url-filters';

@Component({
  selector: 'sg-ads-list',
  imports: [RouterLink, AdCard, EmptyState, FiltersPanel, Pagination],
  templateUrl: './ads-list.html',
})
export class AdsList {
  private readonly service = inject(AdsService);

  // الفلاتر مربوطة بالـ URL (الدالة اللي كتبناها فوق)
  protected readonly url = urlFilters(parseListFilters, listFiltersToParams);
  protected readonly filters = this.url.filters;

  // النتائج بتتجلب تلقائي كل ما الفلاتر تتغير
  protected readonly results = resource({
    params: () => this.filters(),
    loader: ({ params }) => this.service.search(params),
  });

  protected readonly items = computed(() => this.results.value()?.items ?? []);
  protected readonly total = computed(() => this.results.value()?.total ?? 0);
  protected readonly hasFilters = computed(() => hasActiveFilters(this.filters()));
}
