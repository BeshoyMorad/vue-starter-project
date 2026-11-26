import { describe, it, expect } from 'vitest';
import { flattenErrors } from './flattenErrors';

describe('flattenErrors', () => {
  it('maps flat string errors', () => {
    expect(flattenErrors({ email: 'Invalid email', name: 'Required' })).toEqual({
      email: 'Invalid email',
      name: 'Required',
    });
  });

  it('takes the first string of an array', () => {
    expect(flattenErrors({ email: ['Invalid email', 'Too short'] })).toEqual({
      email: 'Invalid email',
    });
  });

  it('joins nested object keys with dots', () => {
    expect(flattenErrors({ user: { profile: { name: 'Required' } } })).toEqual({
      'user.profile.name': 'Required',
    });
  });

  it('adds a bracket-notation alias for a numeric segment in the middle of a path', () => {
    expect(flattenErrors({ 'wallets.0.publicAddress': 'Invalid' })).toEqual({
      'wallets.0.publicAddress': 'Invalid',
      'wallets[0].publicAddress': 'Invalid',
    });
  });

  it('adds a bracket-notation alias for a trailing numeric segment', () => {
    expect(flattenErrors({ 'tags.1': 'Invalid' })).toEqual({
      'tags.1': 'Invalid',
      'tags[1]': 'Invalid',
    });
  });

  it('walks arrays of objects using the index in the path', () => {
    expect(flattenErrors({ wallets: [{ publicAddress: 'Invalid' }] })).toEqual({
      'wallets.0.publicAddress': 'Invalid',
      'wallets[0].publicAddress': 'Invalid',
    });
  });

  it('keeps both the first string and the object items of a mixed array', () => {
    expect(flattenErrors({ items: ['Bad list', { name: 'Required' }] })).toEqual({
      items: 'Bad list',
      'items.1.name': 'Required',
      'items[1].name': 'Required',
    });
  });

  it('skips a top-level message key but keeps a nested one', () => {
    expect(flattenErrors({ message: 'General', email: 'Invalid' })).toEqual({ email: 'Invalid' });
    expect(flattenErrors({ meta: { message: 'Nested' } })).toEqual({ 'meta.message': 'Nested' });
  });

  it('ignores values that are not strings, arrays or objects', () => {
    expect(flattenErrors({ a: 1, b: true, c: null })).toEqual({});
  });

  it.each([[undefined], [null], ['oops'], [42]])('returns an empty map for %j', (input) => {
    expect(flattenErrors(input)).toEqual({});
  });

  describe('independence from any framework', () => {
    const sources = import.meta.glob<string>('./flattenErrors.ts', {
      query: '?raw',
      import: 'default',
      eager: true,
    });

    it('imports nothing', () => {
      expect(Object.values(sources)[0]?.match(/^\s*import\s/gm)).toBeNull();
    });
  });
});
