import { describe, it, expect, afterEach } from 'vitest';
import { configureTable, createContract, resetTableConfig } from '@/lib/table';
import { fetchTableData } from '@/lib/api/table';
import {
  fetchFetcher,
  lastUrl,
  nextEndpoint,
  serve,
  setupComposable,
  waitFor,
} from '@/tests/composableHarness';
import { useDataTable } from './useDataTable';
import { useDataInfiniteScroll } from './useDataInfiniteScroll';

// A project describes its backend once with `configureTable`; no table passes a contract or a
// fetcher. This is the Django REST style page: `?q=&per_page=&page=` and `{ results, count, next }`.

interface Row {
  id: number;
}

afterEach(() => {
  configureTable({ contract: createContract(), fetcher: fetchTableData });
});

const configureDrf = () =>
  configureTable({
    fetcher: fetchFetcher,
    contract: createContract({
      request: {
        search: 'q',
        limit: 'per_page',
        filters: 'flat',
        sortKey: 'ordering',
        order: false,
      },
      response: { items: 'results', total: 'count', hasNext: 'next', hasPrev: 'previous' },
    }),
  });

const drfPage = (url: URL) => {
  const page = Number(url.searchParams.get('page') ?? 1);
  return {
    count: 25,
    next: page < 3 ? `https://api/x?page=${page + 1}` : null,
    previous: page > 1 ? `https://api/x?page=${page - 1}` : null,
    results: [{ id: page }],
  };
};

describe('useDataTable with a configured backend', () => {
  it('sends the configured param names and reads the configured response', async () => {
    configureDrf();
    const endpoint = nextEndpoint();
    const urls = serve(endpoint, drfPage);
    const table = setupComposable(() =>
      useDataTable<Row>({
        endpoint,
        queryKey: [endpoint],
        initialSearch: 'ann',
        initialFilters: { active: true },
      })
    );

    await waitFor(() => expect(table.tableState.value).toBe('success'));
    const url = lastUrl(urls);
    expect(url.searchParams.get('q')).toBe('ann');
    expect(url.searchParams.get('per_page')).toBe('10');
    expect(url.searchParams.get('active')).toBe('true');
    expect(url.searchParams.has('filters[active]')).toBe(false);
    expect(table.data.value).toEqual([{ id: 1 }]);
    expect(table.pagination.value).toMatchObject({ hasNext: true, hasPrev: false, total: 25 });
  });

  it('goes to the next page with the configured contract', async () => {
    configureDrf();
    const endpoint = nextEndpoint();
    const urls = serve(endpoint, drfPage);
    const table = setupComposable(() => useDataTable<Row>({ endpoint, queryKey: [endpoint] }));

    await waitFor(() => expect(table.tableState.value).toBe('success'));
    table.goToNext();
    await waitFor(() => expect(table.data.value).toEqual([{ id: 2 }]));
    expect(lastUrl(urls).searchParams.get('page')).toBe('2');
    expect(table.pagination.value).toMatchObject({ hasNext: true, hasPrev: true });
  });

  it('useDataInfiniteScroll reads the same configuration', async () => {
    configureDrf();
    const endpoint = nextEndpoint();
    const urls = serve(endpoint, drfPage);
    const list = setupComposable(() =>
      useDataInfiniteScroll<Row>({ endpoint, queryKey: [endpoint], initialSearch: 'bo' })
    );

    await waitFor(() => expect(list.data.value).toEqual([{ id: 1 }]));
    expect(lastUrl(urls).searchParams.get('q')).toBe('bo');
  });

  it('a call can still override the configured contract', async () => {
    configureDrf();
    const endpoint = nextEndpoint();
    const urls = serve(endpoint, () => ({ data: [{ id: 9 }], meta: null }));
    const table = setupComposable(() =>
      useDataTable<Row>({
        endpoint,
        queryKey: [endpoint],
        contract: createContract(),
        initialSearch: 'zed',
      })
    );

    await waitFor(() => expect(table.data.value).toEqual([{ id: 9 }]));
    expect(lastUrl(urls).searchParams.get('search')).toBe('zed');
    expect(lastUrl(urls).searchParams.has('q')).toBe(false);
  });

  it('fails clearly when no fetcher is configured', () => {
    resetTableConfig();

    expect(() =>
      setupComposable(() => useDataTable<Row>({ endpoint: '/x', queryKey: ['x'] }))
    ).toThrow(/No table fetcher/);
  });
});
