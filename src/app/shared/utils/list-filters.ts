import { ParamMap } from '@angular/router';

/** الفلاتر المشتركة بين كل القوائم (طلبات، إعلانات، مشتغلين) */
export interface ListFilters {
  q: string;
  skills: string[];
  city: string;
  page: number;
}

export function parseListFilters(p: ParamMap): ListFilters {
  return {
    q: p.get('q') ?? '',
    skills: p.get('skills')?.split(',').filter(Boolean) ?? [],
    city: p.get('city') ?? '',
    page: Math.max(1, Math.floor(Number(p.get('page'))) || 1),
  };
}

export function listFiltersToParams(f: Partial<ListFilters>): Record<string, string | null> {
  const out: Record<string, string | null> = {};
  if ('q' in f) out['q'] = f.q?.trim() || null;
  if ('skills' in f) out['skills'] = f.skills?.length ? f.skills.join(',') : null;
  if ('city' in f) out['city'] = f.city?.trim() || null;
  if ('page' in f) out['page'] = f.page && f.page > 1 ? String(f.page) : null;
  return out;
}

export const hasActiveFilters = (f: ListFilters): boolean => !!(f.q || f.skills.length || f.city);
