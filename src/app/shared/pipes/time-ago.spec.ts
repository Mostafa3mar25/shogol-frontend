import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TimeAgo } from './time-ago';

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

describe('TimeAgo', () => {
  const pipe = new TimeAgo();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-10T12:00:00Z')); // ساعة ثابتة
  });
  afterEach(() => vi.useRealTimers());

  const ago = (seconds: number): string => new Date(Date.now() - seconds * 1000).toISOString();

  it.each([
    [30, 'الآن'],
    [59, 'الآن'],
    [1 * MINUTE, 'قبل دقيقة'],
    [2 * MINUTE, 'قبل دقيقتين'],
    [5 * MINUTE, 'قبل 5 دقائق'],
    [10 * MINUTE, 'قبل 10 دقائق'],
    [11 * MINUTE, 'قبل 11 دقيقة'],
    [30 * MINUTE, 'قبل 30 دقيقة'],
    [1 * HOUR, 'قبل ساعة'],
    [2 * HOUR, 'قبل ساعتين'],
    [5 * HOUR, 'قبل 5 ساعات'],
    [1 * DAY, 'قبل يوم'],
    [3 * DAY, 'قبل 3 أيام'],
    [30 * DAY, 'قبل شهر'],
    [60 * DAY, 'قبل شهرين'],
    [365 * DAY, 'قبل سنة'],
    [730 * DAY, 'قبل سنتين'],
  ])('%i seconds ago → %s', (seconds, expected) => {
    expect(pipe.transform(ago(seconds))).toBe(expected);
  });

  it('returns "الآن" for dates in the future', () => {
    expect(pipe.transform(ago(-3 * HOUR))).toBe('الآن');
  });

  it('returns an empty string for missing or invalid input', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
    expect(pipe.transform('not a date')).toBe('');
  });

  it('accepts Date objects and timestamps too', () => {
    expect(pipe.transform(new Date(Date.now() - 2 * HOUR * 1000))).toBe('قبل ساعتين');
    expect(pipe.transform(Date.now() - 2 * HOUR * 1000)).toBe('قبل ساعتين');
  });
});
