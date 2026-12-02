import { describe, it, expect } from 'vitest';
import { formatCompactNumber, formatNumber, formatPercentage } from './number';

describe('formatNumber', () => {
  it('groups thousands', () => {
    expect(formatNumber(1234567.891, { maximumFractionDigits: 1 })).toBe('1,234,567.9');
  });

  it('can turn grouping off', () => {
    expect(formatNumber(1234567, { useGrouping: false })).toBe('1234567');
  });

  it('reads numeric strings and falls back for bad input', () => {
    expect(formatNumber('1500')).toBe('1,500');
    expect(formatNumber(undefined)).toBe('—');
    expect(formatNumber('x', { fallback: '?' })).toBe('?');
  });

  it('formats in another locale', () => {
    expect(formatNumber(1234.5, { locale: 'de-DE' })).toBe('1.234,5');
  });

  it('writes compact, long compact and significant digits', () => {
    expect(formatNumber(1500, { compact: true })).toBe('1.5K');
    expect(formatNumber(1500, { compact: true, compactDisplay: 'long' })).toBe('1.5 thousand');
    expect(formatNumber(123456, { maximumSignificantDigits: 2 })).toBe('120,000');
  });

  it('shows the sign', () => {
    expect(formatNumber(5, { signDisplay: 'always' })).toBe('+5');
  });

  it('formats a unit', () => {
    expect(formatNumber(50, { unit: 'kilometer-per-hour' })).toBe('50 km/h');
    expect(formatNumber(50, { unit: 'kilometer', unitDisplay: 'long' })).toBe('50 kilometers');
  });

  it('lets intl add any other option', () => {
    expect(formatNumber(5, { intl: { minimumIntegerDigits: 3 } })).toBe('005');
  });
});

describe('formatCompactNumber', () => {
  it('shortens with one decimal by default', () => {
    expect(formatCompactNumber(1_234_567)).toBe('1.2M');
    expect(formatCompactNumber(999)).toBe('999');
  });

  it('accepts the number options', () => {
    expect(formatCompactNumber(1_234_567, { maximumFractionDigits: 2 })).toBe('1.23M');
  });
});

describe('formatPercentage', () => {
  it('formats a whole percentage value', () => {
    expect(formatPercentage(50)).toBe('50%');
    expect(formatPercentage(12.345)).toBe('12.35%');
  });

  it('formats a ratio when asked', () => {
    expect(formatPercentage(0.256, { ratio: true })).toBe('25.6%');
  });

  it('honors digit options, sign and the fallback', () => {
    expect(formatPercentage(5, { minimumFractionDigits: 1 })).toBe('5.0%');
    expect(formatPercentage(5, { signDisplay: 'always' })).toBe('+5%');
    expect(formatPercentage(null)).toBe('—');
  });
});
