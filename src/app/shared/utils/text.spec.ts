import { describe, expect, it } from 'vitest';
import { normalizeArabic } from './text';

describe('normalizeArabic', () => {
  it('removes diacritics', () => {
    expect(normalizeArabic('مُحَمَّد')).toBe('محمد');
  });

  it('removes tatweel (kashida)', () => {
    expect(normalizeArabic('مـحـمـد')).toBe('محمد');
  });

  it.each([
    ['أحمد', 'احمد'],
    ['إسلام', 'اسلام'],
    ['آمن', 'امن'],
  ])('unifies alef variants: %s → %s', (input, expected) => {
    expect(normalizeArabic(input)).toBe(expected);
  });

  it('unifies alef maqsura with yeh, and teh marbuta with heh', () => {
    expect(normalizeArabic('على')).toBe('علي');
    expect(normalizeArabic('مدرسة')).toBe('مدرسه');
  });

  it('lowercases Latin text and trims whitespace', () => {
    expect(normalizeArabic('  SEO ')).toBe('seo');
  });

  it('makes spelling variants match, which is why search uses it', () => {
    expect(normalizeArabic('إكسل')).toBe(normalizeArabic('اكسل'));
    expect(normalizeArabic('مكتبة')).toContain(normalizeArabic('مكتب'));
  });
});
