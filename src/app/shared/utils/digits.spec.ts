import { describe, expect, it } from 'vitest';
import { toLatinDigits } from './digits';

describe('toLatinDigits', () => {
  it('converts Arabic-Indic digits to Latin digits', () => {
    expect(toLatinDigits('٠١٢٣٤٥٦٧٨٩')).toBe('0123456789');
  });

  it('leaves Latin digits and other characters untouched', () => {
    expect(toLatinDigits('ab5-12')).toBe('ab5-12');
  });

  it('handles mixed input and empty strings', () => {
    expect(toLatinDigits('رقم ٥٥٥ و 66')).toBe('رقم 555 و 66');
    expect(toLatinDigits('')).toBe('');
  });
});
