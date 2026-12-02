import { describe, it, expect } from 'vitest';
import { ellipsize, formatPascalCase, formatStatus, truncate } from './text';

describe('truncate', () => {
  it('keeps the start and the end', () => {
    expect(truncate('0x1234567890abcdef')).toBe('0x12...cdef');
    expect(truncate('0x1234567890abcdef', 6, 0)).toBe('0x1234...');
  });

  it('leaves short text and empty values alone', () => {
    expect(truncate('abcdefgh')).toBe('abcdefgh');
    expect(truncate(null)).toBe('');
    expect(truncate(undefined)).toBe('');
  });

  it('accepts a separator', () => {
    expect(truncate('0x1234567890abcdef', 4, 4, { separator: '…' })).toBe('0x12…cdef');
  });
});

describe('ellipsize', () => {
  it('cuts long text to maxLength including the ellipsis', () => {
    expect(ellipsize('The quick brown fox', 10)).toBe('The quick…');
  });

  it('leaves short and empty text alone', () => {
    expect(ellipsize('short', 10)).toBe('short');
    expect(ellipsize(null, 10)).toBe('');
  });

  it('accepts an ellipsis and can cut at a word', () => {
    expect(ellipsize('The quick brown fox', 12, { ellipsis: '...' })).toBe('The quick...');
    expect(ellipsize('The quick brown fox', 14, { wordBoundary: true })).toBe('The quick…');
  });
});

describe('formatPascalCase', () => {
  it('splits camel case into title case words', () => {
    expect(formatPascalCase('detailedView')).toBe('Detailed View');
  });

  it('returns an empty string for empty input, or the fallback', () => {
    expect(formatPascalCase(null)).toBe('');
    expect(formatPascalCase('', { fallback: '-' })).toBe('-');
  });
});

describe('formatStatus', () => {
  it.each([
    ['HELD_BY_ADMIN', 'Held By Admin'],
    ['heldByAdmin', 'Held By Admin'],
    ['held-by-admin', 'Held By Admin'],
    ['active', 'Active'],
  ])('%s is %s', (input, expected) => {
    expect(formatStatus(input)).toBe(expected);
  });

  it('returns an empty string for empty input, or the fallback', () => {
    expect(formatStatus(undefined)).toBe('');
    expect(formatStatus('', { fallback: '—' })).toBe('—');
  });
});
