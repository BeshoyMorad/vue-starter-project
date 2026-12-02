import { describe, it, expect } from 'vitest';
import { formatSubscriptZeros, toPlainDecimalString } from './decimal';

describe('formatSubscriptZeros', () => {
  it('shortens runs of four or more leading zeros', () => {
    expect(formatSubscriptZeros(0.00000123)).toBe('0.0₅123');
  });

  it('can return an html subscript', () => {
    const html = formatSubscriptZeros(0.00000123, { html: true });

    expect(html).toContain('<sub');
    expect(html).toContain('>5</sub>123');
  });

  it('trims long normal decimals to maxDigits', () => {
    expect(formatSubscriptZeros(0.00123456)).toBe('0.0012');
  });

  it('leaves zero, short decimals and non-numbers unchanged', () => {
    expect(formatSubscriptZeros(0)).toBe('0');
    expect(formatSubscriptZeros(0.5)).toBe('0.5');
    expect(formatSubscriptZeros('abc')).toBe('abc');
  });
});

describe('toPlainDecimalString', () => {
  it.each([
    ['1e-7', '0.0000001'],
    ['1.5e-5', '0.000015'],
    ['-2.5e-3', '-0.0025'],
    ['1e3', '1000'],
    ['1.5e3', '1500'],
    ['1.2345e2', '123.45'],
  ])('expands %s', (input, expected) => {
    expect(toPlainDecimalString(input)).toBe(expected);
  });

  it('accepts numbers', () => {
    expect(toPlainDecimalString(1e-7)).toBe('0.0000001');
  });

  it('returns nullish as an empty string and non-numeric text as is', () => {
    expect(toPlainDecimalString(null)).toBe('');
    expect(toPlainDecimalString(undefined)).toBe('');
    expect(toPlainDecimalString('abc')).toBe('abc');
    expect(toPlainDecimalString('123.45')).toBe('123.45');
  });
});
