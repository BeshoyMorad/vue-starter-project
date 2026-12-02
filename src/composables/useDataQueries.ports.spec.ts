import { describe, it, expect, vi } from 'vitest';
import type { TableContract } from '@/lib/table';
import {
  fetchFetcher as realFetch,
  lastUrl,
  nextEndpoint,
  serve,
  setupComposable,
  waitFor,
} from '@/tests/composableHarness';
import { useDataTable } from './useDataTable';
import { useDataInfiniteScroll } from './useDataInfiniteScroll';

// Proof that the transport and the API contract are real ports. Nothing here touches Axios or
// the starter's `{ data, meta }` shape: the fetcher uses `fetch`, and the contract speaks a
// different dialect (`q`, `per_page`, `p`, `{ results, page, hasMore }`).

interface Row {
  id: number;
}

interface Dialect {
  results: Row[];
  page: number;
  hasMore: boolean;
}

const dialectContract: TableContract = {
  toParams: (state) => ({
    limit: state.limit,
    per_page: state.limit,
    q: state.search,
    p: state.page,
  }),
  fromResponse: <TItem>(raw: unknown) => {
    const body = raw as Dialect;
    return {
      items: body.results as unknown as TItem[],
      pagination: { hasNext: body.hasMore, hasPrev: body.page > 1, page: body.page },
      payload: body,
    };
  },
};

const dialectResponse = (url: URL): Dialect => {
  const page = Number(url.searchParams.get('p') ?? 1);
  return { results: [{ id: page }], page, hasMore: page < 3 };
};

const fetchFetcher = vi.fn(realFetch);

describe('swapping the transport (fetch instead of Axios)', () => {
  it('useDataTable loads, sends the contract params, and reports errors', async () => {
    const ok = nextEndpoint();
    const urls = serve(ok, () => ({ data: [{ id: 1 }], meta: null }));
    const table = setupComposable(() =>
      useDataTable<Row>({
        endpoint: ok,
        queryKey: [ok],
        fetcher: fetchFetcher,
        initialSearch: 'ann',
        initialFilters: { status: 'active' },
      })
    );

    await waitFor(() => expect(table.tableState.value).toBe('success'));
    expect(fetchFetcher).toHaveBeenCalledWith(ok, expect.objectContaining({ limit: 10 }));
    expect(table.data.value).toEqual([{ id: 1 }]);
    expect(lastUrl(urls).searchParams.get('search')).toBe('ann');
    expect(lastUrl(urls).searchParams.get('filters[status]')).toBe('active');

    const failing = nextEndpoint();
    serve(failing, () => ({}), 500);
    const broken = setupComposable(() =>
      useDataTable<Row>({ endpoint: failing, queryKey: [failing], fetcher: fetchFetcher })
    );

    await waitFor(() => expect(broken.tableState.value).toBe('error'));
  });

  it('useDataInfiniteScroll pages through it', async () => {
    const endpoint = nextEndpoint();
    serve(endpoint, (url) => {
      const page = Number(url.searchParams.get('page') ?? 1);
      return {
        data: [{ id: page }],
        meta: { currentPage: page, hasNextPage: page < 2, hasPreviousPage: page > 1 },
      };
    });
    const list = setupComposable(() =>
      useDataInfiniteScroll<Row>({ endpoint, queryKey: [endpoint], fetcher: fetchFetcher })
    );
    await waitFor(() => expect(list.data.value).toEqual([{ id: 1 }]));

    await list.fetchNextPage();

    await waitFor(() => expect(list.data.value).toEqual([{ id: 1 }, { id: 2 }]));
    expect(fetchFetcher).toHaveBeenCalledWith(endpoint, expect.objectContaining({ page: 2 }));
    expect(list.hasMore.value).toBe(false);
  });
});

describe('swapping the API contract', () => {
  it('useDataTable sends the contract params, reads its response and pages with it', async () => {
    const endpoint = nextEndpoint();
    const urls = serve(endpoint, dialectResponse);
    const table = setupComposable(() =>
      useDataTable<Row>({
        endpoint,
        queryKey: [endpoint],
        fetcher: fetchFetcher,
        contract: dialectContract,
        limit: 5,
        initialSearch: 'ann',
      })
    );

    await waitFor(() => expect(table.data.value).toEqual([{ id: 1 }]));
    const first = lastUrl(urls).searchParams;
    expect(first.get('q')).toBe('ann');
    expect(first.get('per_page')).toBe('5');
    expect(first.get('p')).toBe('1');
    expect(first.has('page')).toBe(false);
    expect(first.has('search')).toBe(false);

    table.goToNext();

    await waitFor(() => expect(table.data.value).toEqual([{ id: 2 }]));
    expect(lastUrl(urls).searchParams.get('p')).toBe('2');
    expect(table.extraData.value).toMatchObject({ page: 2 });
  });

  it('useDataInfiniteScroll asks the contract for the next page', async () => {
    const endpoint = nextEndpoint();
    const urls = serve(endpoint, dialectResponse);
    const list = setupComposable(() =>
      useDataInfiniteScroll<Row>({
        endpoint,
        queryKey: [endpoint],
        fetcher: fetchFetcher,
        contract: dialectContract,
      })
    );
    await waitFor(() => expect(list.data.value).toEqual([{ id: 1 }]));
    expect(list.hasMore.value).toBe(true);

    await list.fetchNextPage();
    await waitFor(() => expect(list.data.value).toEqual([{ id: 1 }, { id: 2 }]));
    await list.fetchNextPage();

    await waitFor(() => expect(list.data.value).toHaveLength(3));
    expect(lastUrl(urls).searchParams.get('p')).toBe('3');
    expect(list.hasMore.value).toBe(false);
  });

  it('the contract owns the empty-state facts: a search with no rows is search-empty', async () => {
    const endpoint = nextEndpoint();
    serve(endpoint, () => ({ results: [], page: 1, hasMore: false }));
    const table = setupComposable(() =>
      useDataTable<Row>({
        endpoint,
        queryKey: [endpoint],
        fetcher: fetchFetcher,
        contract: dialectContract,
        initialSearch: 'zzz',
      })
    );

    await waitFor(() => expect(table.tableState.value).toBe('search-empty'));
  });
});
