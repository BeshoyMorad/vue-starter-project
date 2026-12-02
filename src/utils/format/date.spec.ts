import { describe, it, expect } from 'vitest';
import {
  convertToLocalDate,
  formatDate,
  formatDateRange,
  formatRelativeTime,
  formatTime,
} from './date';

const UTC = { timeZone: 'UTC' } as const;

describe('formatDate', () => {
  it.each([
    ['date', '05 Mar, 2024'],
    ['month', 'Mar, 2024'],
    ['apiDate', '2024-03-05'],
  ] as const)('mode %s with skipConvert', (mode, expected) => {
    expect(formatDate('2024-03-05', { mode, skipConvert: true })).toBe(expected);
  });

  it('returns an em dash for an invalid date', () => {
    expect(formatDate('not a date', { skipConvert: true })).toBe('—');
  });
});

describe('convertToLocalDate', () => {
  it('treats a date without a zone as UTC', () => {
    expect(convertToLocalDate('2024-03-05T10:00:00').toISOString()).toBe(
      '2024-03-05T10:00:00.000Z'
    );
  });

  it('keeps a date that already ends in Z', () => {
    expect(convertToLocalDate('2024-03-05T10:00:00Z').toISOString()).toBe(
      '2024-03-05T10:00:00.000Z'
    );
  });
});

describe('formatDate options', () => {
  it('formats with Intl options and a locale', () => {
    expect(formatDate('2024-03-05T10:30:00Z', { intl: { dateStyle: 'medium', ...UTC } })).toBe(
      'Mar 5, 2024'
    );
    expect(
      formatDate('2024-03-05T10:30:00Z', {
        locale: 'de-DE',
        intl: { dateStyle: 'long', ...UTC },
      })
    ).toBe('5. März 2024');
  });

  it('formats with a dayjs pattern, which wins over mode', () => {
    expect(formatDate('2024-03-05', { skipConvert: true, pattern: 'dddd' })).toBe('Tuesday');
    expect(formatDate('2024-03-05', { skipConvert: true, mode: 'month', pattern: 'YYYY' })).toBe(
      '2024'
    );
  });

  it('lets intl win over pattern', () => {
    expect(
      formatDate('2024-03-05T10:30:00Z', { pattern: 'YYYY', intl: { year: '2-digit', ...UTC } })
    ).toBe('24');
  });

  it('reads a Date or a timestamp as the exact moment, without the UTC conversion', () => {
    const moment = new Date(2024, 2, 5, 10, 30);

    expect(formatDate(moment, { mode: 'apiDate' })).toBe('2024-03-05');
    expect(formatDate(moment.getTime(), { mode: 'apiDate' })).toBe('2024-03-05');
  });

  it('uses the fallback for empty and invalid values', () => {
    expect(formatDate(undefined, { fallback: '-' })).toBe('-');
    expect(formatDate('nope', { skipConvert: true, fallback: 'n/a' })).toBe('n/a');
  });
});

describe('formatTime', () => {
  const value = '2024-03-05T10:30:00Z';

  it('uses a 12 hour clock by default', () => {
    expect(formatTime(value, UTC)).toBe('10:30 AM');
  });

  it('accepts the clock options', () => {
    expect(formatTime(value, { ...UTC, hour12: false })).toBe('10:30');
    expect(formatTime(value, { ...UTC, second: '2-digit' })).toBe('10:30:00 AM');
  });

  it('accepts a time zone and extra Intl options', () => {
    expect(formatTime(value, { timeZone: 'Asia/Dubai' })).toBe('02:30 PM');
    expect(formatTime(value, { ...UTC, intl: { timeZoneName: 'short' } })).toContain('UTC');
  });

  it('reads a Date as the exact moment', () => {
    expect(formatTime(new Date('2024-03-05T10:30:00Z'), UTC)).toBe('10:30 AM');
  });

  it('uses the fallback for empty and invalid values', () => {
    expect(formatTime(null)).toBe('—');
    expect(formatTime('nope', { skipConvert: true, fallback: '-' })).toBe('-');
  });
});

describe('formatDateRange', () => {
  it('writes one compact range', () => {
    expect(formatDateRange('2024-03-05T10:00:00Z', '2024-03-09T10:00:00Z', { intl: UTC })).toMatch(
      /^Mar 5\s.\s9, 2024$/
    );
  });

  it('uses the fallback when a side is missing', () => {
    expect(formatDateRange('2024-03-05T10:00:00Z', null)).toBe('—');
  });
});

describe('formatRelativeTime', () => {
  const now = '2024-03-05T10:00:00Z';
  const rel = (value: string, options = {}) => formatRelativeTime(value, { now, ...options });

  it.each([
    ['2024-03-05T09:59:30Z', '30 seconds ago'],
    ['2024-03-05T07:00:00Z', '3 hours ago'],
    ['2024-03-04T10:00:00Z', 'yesterday'],
    ['2024-03-07T10:00:00Z', 'in 2 days'],
    ['2024-03-19T10:00:00Z', 'in 2 weeks'],
    ['2024-05-04T10:00:00Z', 'in 2 months'],
    ['2022-03-05T10:00:00Z', '2 years ago'],
    ['2024-03-05T10:00:00Z', 'now'],
  ])('%s is %s', (value, expected) => {
    expect(rel(value)).toBe(expected);
  });

  it('can always write the number and pin a unit', () => {
    expect(rel('2024-03-04T10:00:00Z', { numeric: 'always' })).toBe('1 day ago');
    expect(rel('2024-03-07T10:00:00Z', { unit: 'hour' })).toBe('in 48 hours');
  });

  it('writes another locale', () => {
    expect(rel('2024-03-07T10:00:00Z', { locale: 'de-DE' })).toBe('übermorgen');
  });

  it('compares with the current time by default', () => {
    expect(formatRelativeTime(new Date(Date.now() - 3 * 3600 * 1000))).toBe('3 hours ago');
  });

  it('uses the fallback for empty and invalid values', () => {
    expect(formatRelativeTime(null)).toBe('—');
    expect(rel('nope', { skipConvert: true, fallback: '-' })).toBe('-');
  });
});
