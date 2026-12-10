import { convertToParamMap } from '@angular/router';
import { describe, expect, it } from 'vitest';
import {
  ListFilters,
  hasActiveFilters,
  listFiltersToParams,
  parseListFilters,
} from './list-filters';

const parse = (params: Record<string, string>) => parseListFilters(convertToParamMap(params));

describe('parseListFilters', () => {
  it('returns safe defaults for an empty query string', () => {
    expect(parse({})).toEqual({ q: '', skills: [], city: '', page: 1 });
  });

  it('parses every field', () => {
    expect(parse({ q: 'موقع', skills: 'seo,web-dev', city: 'جدة', page: '3' })).toEqual({
      q: 'موقع',
      skills: ['seo', 'web-dev'],
      city: 'جدة',
      page: 3,
    });
  });

  it('ignores empty segments in the skills list', () => {
    expect(parse({ skills: 'a,,b,' }).skills).toEqual(['a', 'b']);
  });

  it.each([
    ['abc', 1],
    ['0', 1],
    ['-5', 1],
    ['2.7', 2],
  ])('treats page=%s as %i', (page, expected) => {
    expect(parse({ page }).page).toBe(expected);
  });
});

describe('listFiltersToParams', () => {
  it('only touches the keys it was given', () => {
    expect(Object.keys(listFiltersToParams({ city: 'جدة' }))).toEqual(['city']);
    expect(listFiltersToParams({})).toEqual({});
  });

  it('turns empty values into null so Angular removes them from the URL', () => {
    expect(listFiltersToParams({ q: '   ', skills: [], city: '' })).toEqual({
      q: null,
      skills: null,
      city: null,
    });
  });

  it('trims text and joins skills', () => {
    expect(listFiltersToParams({ q: '  موقع ', skills: ['a', 'b'] })).toEqual({
      q: 'موقع',
      skills: 'a,b',
    });
  });

  it('omits page 1 from the URL', () => {
    expect(listFiltersToParams({ page: 1 })).toEqual({ page: null });
    expect(listFiltersToParams({ page: 4 })).toEqual({ page: '4' });
  });

  it('round-trips: filters → URL → filters', () => {
    const filters: ListFilters = {
      q: 'مونتاج',
      skills: ['montage', 'motion'],
      city: 'جدة',
      page: 2,
    };
    const url = listFiltersToParams(filters);

    expect(parseListFilters(convertToParamMap(url))).toEqual(filters);
  });
});

describe('hasActiveFilters', () => {
  const base: ListFilters = { q: '', skills: [], city: '', page: 1 };

  it('is false when nothing is filtered, even on page 3', () => {
    expect(hasActiveFilters({ ...base, page: 3 })).toBe(false);
  });

  it.each([{ q: 'x' }, { skills: ['a'] }, { city: 'جدة' }])('is true for %o', (patch) => {
    expect(hasActiveFilters({ ...base, ...patch })).toBe(true);
  });
});
