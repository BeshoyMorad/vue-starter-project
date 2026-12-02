import { describe, it, expect } from 'vitest';
import { formatList } from './list';

describe('formatList', () => {
  it('joins with a conjunction and trims blanks', () => {
    expect(formatList(['a', ' b ', '', 'c'])).toBe('a, b, and c');
  });

  it('uses the fallback for no usable items', () => {
    expect(formatList(null)).toBe('—');
    expect(formatList([' ', '', null])).toBe('—');
    expect(formatList([], { fallback: '-' })).toBe('-');
  });

  it('accepts type, style and locale', () => {
    expect(formatList(['a', 'b', 'c'], { type: 'disjunction' })).toBe('a, b, or c');
    expect(formatList(['a', 'b'], { locale: 'de-DE' })).toBe('a und b');
  });

  it('shows at most max items and counts the rest', () => {
    expect(formatList(['a', 'b', 'c', 'd'], { max: 2 })).toBe('a, b, and +2');
    expect(formatList(['a', 'b'], { max: 2 })).toBe('a and b');
  });

  it('accepts your own text for the rest', () => {
    expect(formatList(['a', 'b', 'c'], { max: 1, moreLabel: (n) => `${n} more` })).toBe(
      'a and 2 more'
    );
  });
});
