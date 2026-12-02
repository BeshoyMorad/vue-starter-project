import { describe, it, expect } from 'vitest';
import { deriveTableStatus, resolvePagination, type PaginationContext } from './derive';

const offset = (over: Partial<PaginationContext> = {}): PaginationContext => ({
  kind: 'offset',
  page: 1,
  limit: 10,
  itemCount: 10,
  ...over,
});

describe('resolvePagination: whatever subset the backend reports', () => {
  it('everything reported: the backend wins', () => {
    const p = resolvePagination(
      { page: 2, limit: 20, total: 45, totalPages: 3, hasNext: true, hasPrev: true },
      offset()
    );

    expect(p).toMatchObject({
      page: 2,
      limit: 20,
      total: 45,
      totalPages: 3,
      hasNext: true,
      hasPrev: true,
    });
  });

  it('only total: pages come from total / limit', () => {
    expect(resolvePagination({ total: 45 }, offset({ page: 5 }))).toMatchObject({
      totalPages: 5,
      hasNext: false,
      hasPrev: true,
    });
    expect(resolvePagination({ total: 45 }, offset({ page: 4 })).hasNext).toBe(true);
  });

  it('only totalPages: no total is invented', () => {
    const p = resolvePagination({ totalPages: 3 }, offset({ page: 2 }));

    expect(p).toMatchObject({ total: undefined, totalPages: 3, hasNext: true, hasPrev: true });
  });

  it('only a next flag (a `next` link): no pages are known', () => {
    const p = resolvePagination({ hasNext: true }, offset({ page: 1 }));

    expect(p).toMatchObject({ totalPages: undefined, hasNext: true, hasPrev: false });
  });

  it('nothing at all: a full page means there may be more, a short page is the last', () => {
    expect(resolvePagination({}, offset({ itemCount: 10 })).hasNext).toBe(true);
    expect(resolvePagination({}, offset({ itemCount: 7 })).hasNext).toBe(false);
  });

  it('page and limit fall back to what the table asked for', () => {
    expect(resolvePagination({}, offset({ page: 3, limit: 25 }))).toMatchObject({
      page: 3,
      limit: 25,
    });
  });

  it('an empty result still has one page', () => {
    expect(resolvePagination({ total: 0 }, offset({ itemCount: 0 }))).toMatchObject({
      totalPages: 1,
      hasNext: false,
    });
  });

  it('cursor lists follow the cursors, not the row count', () => {
    const cursor = { ...offset(), kind: 'cursor' as const };

    expect(resolvePagination({ nextCursor: 'n' }, cursor)).toMatchObject({
      hasNext: true,
      hasPrev: false,
      nextCursor: 'n',
      prevCursor: null,
    });
    expect(resolvePagination({}, cursor).hasNext).toBe(false);
    expect(resolvePagination({ nextCursor: 'n', hasNext: false }, cursor).hasNext).toBe(false);
  });
});

describe('deriveTableStatus', () => {
  const base = {
    rowCount: 0,
    isLoading: false,
    isError: false,
    hasSearch: false,
    hasFilters: false,
  };

  it('orders loading, error, rows, then the empty messages', () => {
    expect(deriveTableStatus({ ...base, isLoading: true, isError: true })).toBe('loading');
    expect(deriveTableStatus({ ...base, isError: true, rowCount: 3 })).toBe('error');
    expect(deriveTableStatus({ ...base, rowCount: 3, hasFilters: true })).toBe('success');
    expect(deriveTableStatus({ ...base, hasFilters: true, hasSearch: true })).toBe(
      'filtered-empty'
    );
    expect(deriveTableStatus({ ...base, hasSearch: true })).toBe('search-empty');
    expect(deriveTableStatus(base)).toBe('empty');
  });
});
