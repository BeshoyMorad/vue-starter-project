import type { Meta } from '@/types/api';
import { describe, it, expect } from 'vitest';
import type { ComputedRef } from 'vue';
import {
  nextEndpoint,
  serve,
  setupComposable as setup,
  waitFor,
  lastUrl,
} from '@/tests/composableHarness';
import { useDataTable } from './useDataTable';
import { useDataInfiniteScroll } from './useDataInfiniteScroll';
import type { DataTableState, TableStateOptions } from './types';

// Characterization specs for the two data composables. Both derive the same table state from
// a query, so the shared cases run against both. Phase 3 should keep them green while the
// derived state moves into one controller.

interface Item {
  id: number;
}

const OFFSET_META: Meta = {
  currentPage: 1,
  itemsPerPage: 10,
  totalItems: 25,
  totalPages: 3,
  hasPreviousPage: false,
  hasNextPage: true,
};

interface Derived {
  tableState: ComputedRef<DataTableState>;
  isEmpty: ComputedRef<boolean>;
  isSearchEmpty: ComputedRef<boolean>;
  isFilteredEmpty: ComputedRef<boolean>;
  data: ComputedRef<Item[]>;
}

const adapters = [
  {
    name: 'useDataTable',
    use: (endpoint: string, options: Partial<TableStateOptions> = {}) =>
      setup(() => useDataTable<Item>({ endpoint, queryKey: [endpoint], ...options })),
  },
  {
    name: 'useDataInfiniteScroll',
    use: (endpoint: string, options: Partial<TableStateOptions> = {}) =>
      setup(() => useDataInfiniteScroll<Item>({ endpoint, queryKey: [endpoint], ...options })),
  },
] as const;

describe.each(adapters)('$name derived state', ({ use }) => {
  const page = (items: Item[]) => ({ data: items, meta: OFFSET_META });

  it('is loading, then success when rows arrive', async () => {
    const endpoint = nextEndpoint();
    serve(endpoint, () => page([{ id: 1 }, { id: 2 }]));

    const table: Derived = use(endpoint);
    expect(table.tableState.value).toBe('loading');

    await waitFor(() => expect(table.tableState.value).toBe('success'));
    expect(table.data.value).toEqual([{ id: 1 }, { id: 2 }]);
    expect(table.isEmpty.value).toBe(false);
  });

  it('is empty when there are no rows, no search and no filters', async () => {
    const endpoint = nextEndpoint();
    serve(endpoint, () => page([]));

    const table: Derived = use(endpoint);

    await waitFor(() => expect(table.tableState.value).toBe('empty'));
    expect(table.isEmpty.value).toBe(true);
    expect(table.isSearchEmpty.value).toBe(false);
    expect(table.isFilteredEmpty.value).toBe(false);
  });

  it('is search-empty when a search returns nothing', async () => {
    const endpoint = nextEndpoint();
    serve(endpoint, () => page([]));

    const table: Derived = use(endpoint, { initialSearch: 'zzz' });

    await waitFor(() => expect(table.tableState.value).toBe('search-empty'));
    expect(table.isEmpty.value).toBe(false);
    expect(table.isSearchEmpty.value).toBe(true);
    expect(table.isFilteredEmpty.value).toBe(false);
  });

  it('is filtered-empty when filters return nothing, even with a search', async () => {
    const endpoint = nextEndpoint();
    serve(endpoint, () => page([]));

    const table: Derived = use(endpoint, {
      initialSearch: 'zzz',
      initialFilters: { status: 'archived' },
    });

    await waitFor(() => expect(table.tableState.value).toBe('filtered-empty'));
    expect(table.isEmpty.value).toBe(false);
    expect(table.isSearchEmpty.value).toBe(false);
    expect(table.isFilteredEmpty.value).toBe(true);
  });

  it('is error on a failed request, and none of the empty flags are set', async () => {
    const endpoint = nextEndpoint();
    serve(endpoint, () => ({ message: 'Invalid', statusCode: 422 }), 422);

    const table: Derived = use(endpoint);

    await waitFor(() => expect(table.tableState.value).toBe('error'));
    expect(table.isEmpty.value).toBe(false);
    expect(table.isSearchEmpty.value).toBe(false);
    expect(table.isFilteredEmpty.value).toBe(false);
  });

  it('sends page, limit, search, filters and sort on the wire', async () => {
    const endpoint = nextEndpoint();
    const urls = serve(endpoint, () => page([{ id: 1 }]));

    const table: Derived = use(endpoint, {
      limit: 20,
      initialSearch: 'ann',
      initialFilters: { status: 'active' },
      initialSort: { sortKey: 'name', order: 'DESC' },
    });
    await waitFor(() => expect(table.tableState.value).toBe('success'));

    const params = lastUrl(urls).searchParams;
    expect(params.get('page')).toBe('1');
    expect(params.get('limit')).toBe('20');
    expect(params.get('search')).toBe('ann');
    expect(params.get('filters[status]')).toBe('active');
    expect(params.get('sortKey')).toBe('name');
    expect(params.get('order')).toBe('DESC');
  });

  it('sends cursor pagination without a page and reads rows from data', async () => {
    const endpoint = nextEndpoint();
    const urls = serve(endpoint, () => ({
      data: [{ id: 1 }],
      meta: {
        hasNextPage: true,
        hasPreviousPage: false,
        nextCursor: 'c2',
        previousCursor: null,
        limit: 10,
      },
    }));

    const table: Derived = use(endpoint, { paginationType: 'cursor' });
    await waitFor(() => expect(table.tableState.value).toBe('success'));

    expect(lastUrl(urls).searchParams.has('page')).toBe(false);
    expect(lastUrl(urls).searchParams.has('cursor')).toBe(false);
  });
});
