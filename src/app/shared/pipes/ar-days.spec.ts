import { describe, expect, it } from 'vitest';
import { ArDays } from './ar-days';

describe('ArDays', () => {
  const pipe = new ArDays();

  it.each([
    [1, 'يوم'],
    [2, 'يومين'],
    [3, '3 أيام'],
    [10, '10 أيام'],
    [11, '11 يوماً'],
    [30, '30 يوماً'],
  ])('%i → %s', (n, expected) => {
    expect(pipe.transform(n)).toBe(expected);
  });
});
