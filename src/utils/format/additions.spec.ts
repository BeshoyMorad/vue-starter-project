import { describe, it, expect } from 'vitest';
import {
  formatCase,
  formatInitials,
  formatMask,
  formatOrdinal,
  formatPhone,
  formatUnit,
} from './index';

describe('formatUnit', () => {
  it('writes any Intl unit in the locale', () => {
    expect(formatUnit(5, 'kilometer')).toBe('5 km');
    expect(formatUnit(1.256, 'kilogram')).toBe('1.26 kg');
    expect(formatUnit(5, 'kilometer', { unitDisplay: 'long' })).toBe('5 kilometers');
    expect(formatUnit(null, 'meter')).toBe('—');
  });
});

describe('formatOrdinal', () => {
  it.each([
    [1, '1st'],
    [2, '2nd'],
    [3, '3rd'],
    [4, '4th'],
    [11, '11th'],
    [12, '12th'],
    [13, '13th'],
    [21, '21st'],
    [22, '22nd'],
    [101, '101st'],
    [1000, '1,000th'],
  ])('%i is %s in English', (value, text) => {
    expect(formatOrdinal(value)).toBe(text);
  });

  it('gives the plain number in other languages, and the fallback for non-integers', () => {
    expect(formatOrdinal(3, { locale: 'ar-EG' })).toBe('٣');
    expect(formatOrdinal(1.5)).toBe('—');
    expect(formatOrdinal('x', { fallback: '' })).toBe('');
  });
});

describe('formatPhone', () => {
  it('writes the number for people, or for links and APIs', () => {
    // The grouping is libphonenumber's official one for each country.
    expect(formatPhone('+14155552671')).toBe('+1 415 555 2671');
    expect(formatPhone('+14155552671', { style: 'national' })).toBe('(415) 555-2671');
    expect(formatPhone('+20 10 01234567', { style: 'e164' })).toBe('+201001234567');
    expect(formatPhone('+14155552671', { style: 'uri' })).toBe('tel:+14155552671');
  });

  it('keeps what it cannot read, and uses the fallback for nothing', () => {
    expect(formatPhone('12')).toBe('12');
    expect(formatPhone(null)).toBe('—');
  });
});

describe('formatCase', () => {
  it.each([
    ['title', 'hello WORLD again', 'Hello World Again'],
    ['sentence', 'hello WORLD', 'Hello world'],
    ['upper', 'abc', 'ABC'],
    ['lower', 'ABC', 'abc'],
  ] as const)('%s', (textCase, input, output) => {
    expect(formatCase(input, textCase)).toBe(output);
  });

  it('uses the locale rules and leaves scripts without case alone', () => {
    expect(formatCase('istanbul', 'upper', { locale: 'tr' })).toBe('İSTANBUL');
    expect(formatCase('مرحبا', 'title')).toBe('مرحبا');
    expect(formatCase(null, 'title', { fallback: '-' })).toBe('-');
  });
});

describe('formatInitials', () => {
  it('takes the first and last names', () => {
    expect(formatInitials('Ann Marie Lee')).toBe('AL');
    expect(formatInitials('  ann  ')).toBe('A');
    expect(formatInitials('Ann Marie Lee', { max: 3 })).toBe('AML');
    expect(formatInitials('محمد علي')).toBe('مع');
    expect(formatInitials('', { fallback: '?' })).toBe('?');
  });
});

describe('formatMask', () => {
  it('hides all but the last characters by default', () => {
    expect(formatMask('4111111111111111')).toBe('••••••••••••1111');
    expect(formatMask('secret@mail.com', { visible: 2, keep: 'start', char: '*' })).toBe(
      'se*************'
    );
    expect(formatMask('123')).toBe('123');
    expect(formatMask(null)).toBe('');
  });
});
