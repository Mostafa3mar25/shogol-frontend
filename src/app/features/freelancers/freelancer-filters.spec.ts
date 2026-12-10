import { convertToParamMap } from '@angular/router';
import { describe, expect, it } from 'vitest';
import {
  freelancerFiltersToParams,
  hasActiveFreelancerFilters,
  parseFreelancerFilters,
} from './freelancer-filters';

const parse = (params: Record<string, string>) => parseFreelancerFilters(convertToParamMap(params));

describe('parseFreelancerFilters', () => {
  it('keeps the shared list filters and adds safe defaults', () => {
    expect(parse({ q: 'مصمم' })).toMatchObject({ q: 'مصمم', page: 1, rating: 0, online: false });
  });

  it.each([
    ['4', 4],
    ['1', 1],
    ['5', 5],
    ['3.9', 3],
    ['0', 0],
    ['6', 0],
    ['99', 0],
    ['abc', 0],
  ])('rating=%s → %i (invalid values fall back to 0)', (rating, expected) => {
    expect(parse({ rating }).rating).toBe(expected);
  });

  it('only accepts online=1', () => {
    expect(parse({ online: '1' }).online).toBe(true);
    expect(parse({ online: 'true' }).online).toBe(false);
  });
});

describe('freelancerFiltersToParams', () => {
  it('writes rating and online', () => {
    expect(freelancerFiltersToParams({ rating: 4, online: true })).toEqual({
      rating: '4',
      online: '1',
    });
  });

  it('removes them from the URL when they are off', () => {
    expect(freelancerFiltersToParams({ rating: 0, online: false })).toEqual({
      rating: null,
      online: null,
    });
  });
});

describe('hasActiveFreelancerFilters', () => {
  it('counts rating and online as active filters', () => {
    expect(hasActiveFreelancerFilters(parse({}))).toBe(false);
    expect(hasActiveFreelancerFilters(parse({ rating: '3' }))).toBe(true);
    expect(hasActiveFreelancerFilters(parse({ online: '1' }))).toBe(true);
  });
});
