import { describe, it, expect } from 'vitest';
import { fillLabel, mergeLabels } from './labels';

describe('mergeLabels', () => {
  const defaults = { a: 'A', b: 'B' };

  it('returns the defaults without overrides', () => {
    expect(mergeLabels(defaults)).toEqual(defaults);
  });

  it('lets overrides win', () => {
    expect(mergeLabels(defaults, { a: 'X' })).toEqual({ a: 'X', b: 'B' });
  });

  it('ignores undefined overrides and does not mutate the defaults', () => {
    expect(mergeLabels(defaults, { a: undefined, b: 'Y' })).toEqual({ a: 'A', b: 'Y' });
    expect(defaults).toEqual({ a: 'A', b: 'B' });
  });

  it('keeps an empty string override', () => {
    expect(mergeLabels(defaults, { a: '' }).a).toBe('');
  });
});

describe('fillLabel', () => {
  it('replaces named placeholders', () => {
    expect(fillLabel('Up to {max} files, {max} only', { max: 3 })).toBe('Up to 3 files, 3 only');
  });

  it('leaves unknown placeholders untouched', () => {
    expect(fillLabel('Hi {name}', {})).toBe('Hi {name}');
  });
});
