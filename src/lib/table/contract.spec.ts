import { describe, it, expect } from 'vitest';
import { createContract } from './contract';
import type { TableQueryState } from './types';

const state = (over: Partial<TableQueryState> = {}): TableQueryState => ({
  limit: 10,
  filters: {},
  page: 1,
  cursor: null,
  paginationType: 'offset',
  ...over,
});

describe('createContract with no mapping (the starter backend)', () => {
  const contract = createContract();

  it('sends page, limit, search, sort and bracket filters', () => {
    const params = contract.toParams(
      state({
        page: 2,
        search: 'al',
        sortKey: 'name',
        order: 'DESC',
        filters: { status: 'active', archived: false, empty: '', none: null },
      })
    );

    expect(params).toEqual({
      page: 2,
      limit: 10,
      search: 'al',
      sortKey: 'name',
      order: 'DESC',
      'filters[status]': 'active',
      'filters[archived]': false,
    });
  });

  it('sends the cursor instead of the page for cursor tables, and nothing on the first page', () => {
    expect(contract.toParams(state({ paginationType: 'cursor' }))).toEqual({ limit: 10 });
    expect(contract.toParams(state({ paginationType: 'cursor', cursor: 'c2' }))).toEqual({
      limit: 10,
      cursor: 'c2',
    });
  });

  it('reads rows and every pagination fact from { data, meta }', () => {
    const page = contract.fromResponse({
      data: [{ id: 1 }],
      meta: {
        currentPage: 2,
        itemsPerPage: 10,
        totalItems: 42,
        totalPages: 5,
        hasNextPage: true,
        hasPreviousPage: true,
      },
    });

    expect(page.items).toEqual([{ id: 1 }]);
    expect(page.pagination).toEqual({
      page: 2,
      limit: 10,
      total: 42,
      totalPages: 5,
      hasNext: true,
      hasPrev: true,
    });
  });

  it('reports only what the response holds', () => {
    expect(contract.fromResponse({ data: [] }).pagination).toEqual({});
    expect(
      contract.fromResponse({ data: [], meta: { nextCursor: 'n', limit: 5 } }).pagination
    ).toEqual({ nextCursor: 'n', limit: 5 });
  });

  it('survives a missing or broken body', () => {
    expect(contract.fromResponse(null).items).toEqual([]);
    expect(contract.fromResponse({ data: 'oops' }).items).toEqual([]);
  });

  it('lets a table pick the rows out of a nested payload', () => {
    const page = contract.fromResponse({ data: { users: [{ id: 1 }], summary: 3 } }, (payload) =>
      Reflect.get(payload as object, 'users')
    );

    expect(page.items).toEqual([{ id: 1 }]);
    expect(page.payload).toEqual({ users: [{ id: 1 }], summary: 3 });
  });
});

describe('createContract with a mapping (other backends)', () => {
  it('speaks Django REST Framework: page_size, flat filters, results, count, next link', () => {
    const drf = createContract({
      request: { limit: 'page_size', filters: 'flat' },
      response: { items: 'results', total: 'count', hasNext: 'next', hasPrev: 'previous' },
    });

    expect(drf.toParams(state({ filters: { role: 'admin' } }))).toEqual({
      page: 1,
      page_size: 10,
      role: 'admin',
    });
    expect(
      drf.fromResponse({ count: 31, next: '/users?page=2', previous: null, results: [{ id: 1 }] })
    ).toMatchObject({
      items: [{ id: 1 }],
      pagination: { total: 31, hasNext: true },
    });
  });

  it('drops a param mapped to false, renames sort values, and adds params from the state', () => {
    const contract = createContract({
      request: {
        limit: false,
        sortKey: false,
        order: false,
        orderValues: { asc: 'asc', desc: 'desc' },
        extra: (s) =>
          s.sortKey ? { ordering: `${s.order === 'DESC' ? '-' : ''}${s.sortKey}` } : {},
      },
    });

    expect(contract.toParams(state({ sortKey: 'name', order: 'DESC' }))).toEqual({
      page: 1,
      ordering: '-name',
    });
  });

  it('tries several paths and takes numbers sent as strings', () => {
    const contract = createContract({ response: { total: ['pagination.total', 'meta.total'] } });

    expect(contract.fromResponse({ data: [], meta: { total: '12' } }).pagination.total).toBe(12);
  });
});
