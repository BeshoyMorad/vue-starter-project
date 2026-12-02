import { describe, it, expect } from 'vitest';
import { formatFileSize } from './fileSize';

describe('formatFileSize', () => {
  it.each([[0], [-1], [Number.NaN], [Number.POSITIVE_INFINITY]])('returns 0 B for %s', (bytes) => {
    expect(formatFileSize(bytes)).toBe('0 B');
  });

  it('uses base 1000 and two decimals by default', () => {
    expect(formatFileSize(500)).toBe('500.00 B');
    expect(formatFileSize(1_500_000)).toBe('1.50 MB');
  });

  it('uses base 1024 and binary units when binary is true', () => {
    expect(formatFileSize(1_500_000, { binary: true })).toBe('1.43 MiB');
    expect(formatFileSize(1024, { binary: true })).toBe('1.00 KiB');
  });

  it('honors the decimals option', () => {
    expect(formatFileSize(1500, { decimals: 0 })).toBe('2 KB');
  });

  it('does not run past the largest unit', () => {
    expect(formatFileSize(1e18)).toMatch(/TB$/);
  });

  it('reads numeric strings', () => {
    expect(formatFileSize('1500000')).toBe('1.50 MB');
    expect(formatFileSize(null)).toBe('0 B');
  });

  it('accepts your own units and separator', () => {
    expect(formatFileSize(1_500_000, { units: ['بايت', 'ك.ب', 'م.ب'], separator: ' ' })).toBe(
      '1.50 م.ب'
    );
    expect(formatFileSize(0, { units: ['بايت'] })).toBe('0 بايت');
  });

  it('can trim trailing zeros', () => {
    expect(formatFileSize(1500, { trimZeros: true })).toBe('1.5 KB');
    expect(formatFileSize(2000, { trimZeros: true })).toBe('2 KB');
  });

  it('can use the locale digits and decimal mark', () => {
    expect(formatFileSize(1_500_000, { localized: true, locale: 'de-DE' })).toBe('1,50 MB');
  });
});
