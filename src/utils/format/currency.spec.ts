import { describe, it, expect } from 'vitest';
import { formatCurrency } from './currency';

describe('formatCurrency', () => {
  it('defaults to en-US USD', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50');
  });

  it('accepts currency and fraction digit options', () => {
    expect(formatCurrency(1, { currency: 'EUR' })).toBe('€1.00');
    expect(formatCurrency(1.5, { maximumFractionDigits: 0 })).toBe('$2');
  });

  it('reads numeric strings from the API', () => {
    expect(formatCurrency('1234.5')).toBe('$1,234.50');
  });

  it.each([[null], [undefined], [''], ['abc'], [Number.NaN]])(
    'returns the fallback for %j',
    (v) => {
      expect(formatCurrency(v)).toBe('—');
      expect(formatCurrency(v, { fallback: '-' })).toBe('-');
    }
  );

  it('formats in another locale and currency', () => {
    expect(formatCurrency(10, { currency: 'EGP', locale: 'ar-EG' })).toMatch(/١٠/);
  });

  it('shows the code or the name with display', () => {
    expect(formatCurrency(5, { display: 'code' })).toContain('USD');
    expect(formatCurrency(5, { display: 'name' })).toContain('US dollars');
  });

  it('writes the compact form', () => {
    expect(formatCurrency(1_500_000, { compact: true })).toBe('$1.5M');
  });

  it('writes negatives in accounting style and always shows the sign', () => {
    expect(formatCurrency(-5, { sign: 'accounting' })).toBe('($5.00)');
    expect(formatCurrency(5, { signDisplay: 'always' })).toBe('+$5.00');
  });

  it('lets intl override a named option', () => {
    expect(
      formatCurrency(1.234, { maximumFractionDigits: 0, intl: { maximumFractionDigits: 3 } })
    ).toBe('$1.234');
  });
});
