import { ParamMap } from '@angular/router';
import {
  hasActiveFilters,
  listFiltersToParams,
  parseListFilters,
} from '../../shared/utils/list-filters';
import { FreelancerFilters } from './freelancer.model';
import { FormBuilder, Validators } from '@angular/forms';
import { inject } from '@angular/core';

export function parseFreelancerFilters(p: ParamMap): FreelancerFilters {
  const rating = Math.floor(Number(p.get('rating')));
  return {
    ...parseListFilters(p), // q و skills و city و page
    rating: rating >= 1 && rating <= 5 ? rating : 0, // أي قيمة غلط ← 0
    online: p.get('online') === '1',
  };
}

export function freelancerFiltersToParams(
  f: Partial<FreelancerFilters>,
): Record<string, string | null> {
  const out = listFiltersToParams(f); // الحقول المشتركة
  if ('rating' in f) out['rating'] = f.rating ? String(f.rating) : null;
  if ('online' in f) out['online'] = f.online ? '1' : null;
  return out;
}

export const hasActiveFreelancerFilters = (f: FreelancerFilters): boolean =>
  hasActiveFilters(f) || f.rating > 0 || f.online;
