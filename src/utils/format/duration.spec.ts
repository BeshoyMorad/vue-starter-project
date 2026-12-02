import { describe, it, expect } from 'vitest';
import { formatDuration } from './duration';

describe('formatDuration', () => {
  it.each([
    [3723, '1:02:03'],
    [125, '2:05'],
    [5, '0:05'],
    [0, '0:00'],
  ])('clock style writes %s as %s', (seconds, expected) => {
    expect(formatDuration(seconds, { style: 'clock' })).toBe(expected);
  });

  it('writes short units by default', () => {
    expect(formatDuration(3723)).toBe('1 hr 2 min 3 sec');
    expect(formatDuration(90061)).toBe('1 day 1 hr 1 min 1 sec');
  });

  it('writes long and narrow units', () => {
    expect(formatDuration(3723, { style: 'long' })).toBe('1 hour, 2 minutes, 3 seconds');
    expect(formatDuration(3723, { style: 'narrow' })).toBe('1h 2m 3s');
  });

  it('skips zero parts and writes zero as seconds', () => {
    expect(formatDuration(3600)).toBe('1 hr');
    expect(formatDuration(0)).toBe('0 sec');
  });

  it('keeps only the largest parts', () => {
    expect(formatDuration(3723, { maxParts: 2 })).toBe('1 hr 2 min');
  });

  it('reads milliseconds and numeric strings', () => {
    expect(formatDuration(65_000, { inputUnit: 'millisecond', style: 'clock' })).toBe('1:05');
    expect(formatDuration('125', { style: 'clock' })).toBe('2:05');
  });

  it('writes another locale', () => {
    expect(formatDuration(125, { locale: 'de-DE', style: 'long' })).toContain('Minuten');
  });

  it.each([[null], [undefined], [-5], ['abc']])('uses the fallback for %j', (value) => {
    expect(formatDuration(value)).toBe('—');
    expect(formatDuration(value, { fallback: '-' })).toBe('-');
  });
});
