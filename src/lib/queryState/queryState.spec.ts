import { afterEach, describe, expect, it, vi } from 'vitest';
import { compressToEncodedURIComponent } from 'lz-string';
import {
  decodeQueryState,
  encodeQueryState,
  packQueryValue,
  unpackQueryValue,
  windowAdapter,
} from './index';

const company = { id: 42, name: 'Acme & Sons', logo: 'https://cdn.test/acme.png' };

describe('encodeQueryState / decodeQueryState', () => {
  it('round-trips plain values and keeps them readable', () => {
    const search = encodeQueryState({
      page: 3,
      limit: 20,
      search: 'ana',
      sortKey: 'name',
      order: 'DESC',
    });
    expect(search).toBe('page=3&limit=20&search=ana&sortKey=name&order=DESC');
    expect(decodeQueryState(search)).toEqual({
      page: 3,
      limit: 20,
      search: 'ana',
      sortKey: 'name',
      order: 'DESC',
    });
  });

  it('leaves out defaults and empty values', () => {
    expect(encodeQueryState({ page: 1, search: '  ', filters: {}, selections: {} })).toBe('');
  });

  it('carries filters and the selected option objects compressed, so a link needs no request', () => {
    const search = encodeQueryState({ filters: { company: 42 }, selections: { company } });
    expect(search).not.toContain('Acme');
    expect(decodeQueryState(search)).toEqual({
      filters: { company: 42 },
      selections: { company },
    });
  });

  it('keeps other params of the URL and replaces its own', () => {
    const next = encodeQueryState({ page: 2 }, {}, 'tab=billing&page=9&limit=5');
    expect(new URLSearchParams(next).get('tab')).toBe('billing');
    expect(new URLSearchParams(next).get('page')).toBe('2');
    expect(new URLSearchParams(next).get('limit')).toBeNull();
  });

  it('prefixes every param so two tables do not collide', () => {
    const a = encodeQueryState({ page: 2, search: 'x' }, { prefix: 'users_' });
    const both = encodeQueryState({ page: 5 }, { prefix: 'orders_' }, a);
    expect(decodeQueryState(both, { prefix: 'users_' })).toEqual({ page: 2, search: 'x' });
    expect(decodeQueryState(both, { prefix: 'orders_' })).toEqual({ page: 5 });
  });

  it('only writes the order together with a sort key', () => {
    expect(encodeQueryState({ order: 'ASC' })).toBe('');
  });
});

describe('decoding hostile or broken input', () => {
  it('ignores values that are not positive integers, and clamps the limit', () => {
    expect(decodeQueryState('page=-1&limit=abc')).toEqual({});
    expect(decodeQueryState('page=0')).toEqual({});
    expect(decodeQueryState('page=1.5&limit=9999')).toEqual({ limit: 200 });
    expect(decodeQueryState('limit=9999', { maxLimit: 50 })).toEqual({ limit: 50 });
  });

  it('ignores an order that is not ASC or DESC', () => {
    expect(decodeQueryState('order=sideways')).toEqual({});
  });

  it('returns nothing for filters that are not valid compressed JSON', () => {
    expect(decodeQueryState('f=not-valid')).toEqual({});
    expect(decodeQueryState(`f=${compressToEncodedURIComponent('[1,2]')}`)).toEqual({});
    expect(decodeQueryState(`f=${compressToEncodedURIComponent('"text"')}`)).toEqual({});
  });

  it('drops prototype-polluting keys at every depth', () => {
    const packed = compressToEncodedURIComponent(
      '{"a":1,"__proto__":{"polluted":true},"deep":{"constructor":{"x":1},"ok":2}}'
    );
    const value = unpackQueryValue(packed);
    expect(value).toEqual({ a: 1, deep: { ok: 2 } });
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it('refuses a param longer than the cap', () => {
    const big = packQueryValue({
      list: Array.from({ length: 5000 }, (_, i) => `item-${i}-${Math.random()}`),
    });
    expect(big && big.length).toBeGreaterThan(8000);
    expect(unpackQueryValue(big)).toBeUndefined();
    expect(unpackQueryValue(big, big?.length)).toBeDefined();
  });

  it('cuts nesting that is deeper than it should be', () => {
    const deep = { a: { b: { c: { d: { e: { f: { g: { h: 1 } } } } } } } };
    const value = unpackQueryValue(packQueryValue(deep));
    expect(JSON.stringify(value)).not.toContain('"h"');
  });
});

describe('windowAdapter', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('writes the query string with replaceState and keeps the path, hash and history state', () => {
    window.history.replaceState({ router: 'state' }, '', '/users#top');
    windowAdapter.write('page=2');
    expect(window.location.pathname + window.location.search + window.location.hash).toBe(
      '/users?page=2#top'
    );
    expect(window.history.state).toEqual({ router: 'state' });
    windowAdapter.write('');
    expect(window.location.search).toBe('');
  });

  it('reads the query string and tells about back-button changes', () => {
    window.history.replaceState(null, '', '/?page=4');
    expect(decodeQueryState(windowAdapter.read())).toEqual({ page: 4 });
    const onChange = vi.fn();
    const stop = windowAdapter.subscribe?.(onChange);
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(onChange).toHaveBeenCalledTimes(1);
    stop?.();
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
