import { Component, computed, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { FiltersPanel } from '../../../shared/ui/filters-panel/filters-panel';
import { Pagination } from '../../../shared/ui/pagination/pagination';
import { RatingFilter } from '../../../shared/ui/rating-filter/rating-filter';
import { urlFilters } from '../../../shared/utils/url-filters';
import { FreelancerCard } from '../components/freelancer-card/freelancer-card';
import {
  freelancerFiltersToParams,
  hasActiveFreelancerFilters,
  parseFreelancerFilters,
} from '../freelancer-filters';
import { FreelancersService } from '../freelancers-service';

@Component({
  selector: 'sg-freelancers-list',
  imports: [RouterLink, EmptyState, FiltersPanel, Pagination, RatingFilter, FreelancerCard],
  templateUrl: './freelancers-list.html',
})
export class FreelancersList {
  private readonly service = inject(FreelancersService);

  protected readonly url = urlFilters(parseFreelancerFilters, freelancerFiltersToParams);
  protected readonly filters = this.url.filters;

  protected readonly results = resource({
    params: () => this.filters(),
    loader: ({ params }) => this.service.search(params),
  });

  protected readonly items = computed(() => this.results.value()?.items ?? []);
  protected readonly total = computed(() => this.results.value()?.total ?? 0);
  protected readonly hasFilters = computed(() => hasActiveFreelancerFilters(this.filters()));
}