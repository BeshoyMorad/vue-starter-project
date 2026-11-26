import type { DocPageContent, DocSection } from '@/modules/doc/shared/types';
import { TABLE_GUIDE_RETURN_SECTIONS } from './returns';

const SIGNATURE_CODE = `useDataTable<TData, TFilters, TError>(options: UseTableOptions<TFilters>)

TData     row type            useDataTable<AssetVault, AssetFilter>(...)
TFilters  shape of filters    { networkId?: number; status?: AssetStatus }

options (from src/composables/types.ts)
  queryKey        required  queryKeys.assets.list.queryKey      (never an inline array)
  endpoint        required  apiRoute('assets.list')
  paginationType  'offset' (default) | 'cursor' | 'none'
  limit           page size, default 10
  initialSearch / searchDebounce (default 500 ms)
  initialFilters
  initialSort     { sortKey, order: 'ASC' | 'DESC' }
  query           extra params (ref / getter) merged into every request, e.g. a parent id
  extractData     (data) => rows    when the list is nested inside data
  queryOptions    any useQuery option: enabled, staleTime, refetchInterval, queryFn (mocks)`;

const REAL_CODE = `// src/modules/helper/pages/Index.vue
const {
  data, pagination, isLoading, isError, refetch,
  isEmpty, isSearchEmpty, isFilteredEmpty,
  search, goToPage, goToNext, goToPrev, changeLimit,
  filters, setFilters, clearFilters, sort,
} = useDataTable<AssetVault, AssetFilter>({
  queryKey: queryKeys.assets.list.queryKey,
  endpoint: apiRoute('assets.list'),
});

// <Table
//   :columns="assetColumns" :value="data" :loading="isLoading"
//   :is-error="isError" :error-action="refetch"
//   :is-search-empty="isSearchEmpty" :is-filtered-empty="isFilteredEmpty"
//   :pagination="pagination"
//   @page-change="goToPage" @next="goToNext" @prev="goToPrev"
//   @limit-change="changeLimit" @sort="sort" />`;

const WHAT_CODE = `One call replaces: query, loading flags, page state, search debounce, filter state,
sort state, empty states, and cache keys.

 search / filters / sort / page / limit      (useTableState: refs)
        |  baseParams (computed, cleaned of empty values)
        v
 queryKey = [...options.queryKey, baseParams]   <- every change is a new cache entry
        |
 useQuery -> fetchTableData(endpoint, params)   -> api.get(endpoint, { params })
        |
 data / pagination / tableState / empty flags   (computed from the response)

Changing search, filters, limit or sort resets page to 1 (or cursor to null).
keepPreviousData keeps the old rows visible while the next page loads.`;

const REQUEST_CODE = `GET /assets?page=2&limit=10&search=eth&sortKey=id&order=DESC&filters[networkId]=3

// with createContract({ request: { filters: 'flat' } }) in configureTable
GET /assets?page=2&limit=10&networkId=3

// cursor
GET /assets?limit=10&cursor=eyJpZCI6MTB9

// empty, null and undefined values are removed before sending`;

const FILTER_CODE = `// 1) the dialog collects values and emits them
emit('apply', { networkId: networkId.value, status: status.value });

// 2) the page forwards them
// <AssetFiltersDialog :filters="filters" @apply="setFilters" @clear="clearFilters" />

// setFilters MERGES:  setFilters({ status: 'ACTIVE' }) keeps networkId
// setFilters({})       or clearFilters() resets all
// Filter badge:        hasFilters / hasActiveFilters (search OR filters)`;

const EMPTY_CODE = `// tableState: 'loading' | 'error' | 'empty' | 'search-empty' | 'filtered-empty' | 'success'

// Page-level empty (no data at all, no search, no filters): show a placeholder, hide toolbar
// <EmptyPlaceholder v-if="isEmpty" ... />
// <Table v-else ... />

// Table handles search-empty and filtered-empty through its props:
// :is-search-empty="isSearchEmpty" :is-filtered-empty="isFilteredEmpty"
// and offers a retry with :error-action="refetch"`;

const RULES_ITEMS = [
  {
    name: 'Always useDataTable for lists',
    description:
      'Rule data-fetching.md: no manual pagination, no watch on page. For infinite lists use useDataInfiniteScroll (same options).',
  },
  {
    name: 'queryKey from queryKeys',
    description:
      'The composable appends the params itself, so invalidateQueries({ queryKey: queryKeys.assets.list.queryKey }) refreshes every page, search and filter combination.',
  },
  {
    name: 'endpoint from apiRoute',
    description:
      'For a nested resource pass the id: endpoint: apiRoute("users.wallets", { id }) and a reactive queryKey.',
  },
  {
    name: 'Server side everything',
    description:
      'Search, filter and sort are sent to the API. Do not filter data.value in the component.',
  },
  {
    name: 'Contract',
    description:
      'Describe your backend once with configureTable (main.ts): param names and response shape in a contract, the HTTP client in a fetcher. Pages never map responses.',
  },
  {
    name: 'Columns',
    description:
      'ColumnDef<TRow, unknown>[] in the module columns/ folder. Use formatters and StatusBadge in cells. Hide columns by permission with a computed filter.',
  },
] as const;

const CURSOR_CODE = `// Cursor pagination (CursorPaginatedResponse): hasNextPage / nextCursor / previousCursor
const { data, pagination, goToNext, goToPrev } = useDataTable<Row>({
  queryKey: queryKeys.logs.list.queryKey,
  endpoint: apiRoute('logs.list'),
  paginationType: 'cursor',
});
// goToPage does nothing in cursor mode

// Nested rows, extra params, conditional fetch
useDataTable<Wallet>({
  queryKey: queryKeys.users.wallets(id).queryKey,
  endpoint: apiRoute('users.wallets', { id }),
  query: () => ({ includeArchived: showArchived.value }),
  extractData: (d) => (d as { wallets: Wallet[] }).wallets,
  queryOptions: { enabled: computed(() => !!id.value) },
});`;

const TYPES_CODE = `// Edit these when the backend changes
src/main.ts                        configureTable({ fetcher, contract? })  <- the one place
src/lib/table/contract.ts          createContract: param names and response paths (defaults: the starter backend)
src/lib/api/table.ts               fetchTableData, the Axios fetcher (swap it for ofetch or fetch)
src/composables/types.ts           TableParams, TableStateOptions, return types, DataTableState`;

const CONFIG_CODE = `// main.ts: once per project
import { configureTable, createContract } from '@/lib/table';

configureTable({
  fetcher: myFetcher,                 // (endpoint, params) => Promise<unknown>: Axios, ofetch, fetch...
  contract: createContract({          // a Django REST style backend, described as data
    request: { search: 'q', limit: 'per_page', filters: 'flat', order: false },
    response: { items: 'results', total: 'count', hasNext: 'next', hasPrev: 'previous' },
  }),
});

// The starter's own backend needs no contract: createContract() with no mapping is the default.
configureTable({ fetcher: fetchTableData });

// A table with a different backend passes its own, which wins:
useDataTable({ endpoint, queryKey, contract: otherContract });

// Map only what your backend sends: total, totalPages, page, limit, hasNext, hasPrev, cursors.
// The rest is worked out (resolvePagination): totalPages from total / limit, hasNext from a full page.
// Paths with dots ('meta.total') or alternatives (['meta.limit', 'meta.itemsPerPage']), sort values
// (orderValues: { asc: 'asc', desc: 'desc' }), computed params (extra: (state) => ({ ... })).
// Anything else: write a TableContract by hand (toParams and fromResponse).

// Errors follow the same idea: tell apiError how your client reports a body.
import { setApiErrorReader } from '@/utils/apiError';
setApiErrorReader((err) => (err instanceof MyError ? { body: err.payload } : undefined));`;

const SECTIONS: readonly DocSection[] = [
  {
    title: 'What it does',
    description:
      'useDataTable is the standard way to show a server list: offset or cursor pagination, search, filters, sorting and empty states.',
    code: WHAT_CODE,
    header: 'overview',
  },
  {
    title: 'A real usage',
    description: 'The helper assets page: copy this shape for every table page.',
    code: REAL_CODE,
    header: 'helper/pages/Index.vue',
  },
  {
    title: 'Options and generics',
    description: 'Only queryKey and endpoint are required.',
    code: SIGNATURE_CODE,
    header: 'signature',
  },
  {
    title: 'The request it sends',
    description: 'Know the query string so you can agree on names with the backend.',
    code: REQUEST_CODE,
    header: 'request',
  },
  ...TABLE_GUIDE_RETURN_SECTIONS,
  {
    title: 'Filters in practice',
    description: 'Filters live in a dialog component and are applied with setFilters.',
    code: FILTER_CODE,
    header: 'filters',
  },
  {
    title: 'Empty and error states',
    description: 'Use the flags, do not compute your own.',
    code: EMPTY_CODE,
    header: 'states',
  },
  {
    title: 'Cursor, nested data and conditional fetch',
    description: 'Less common options.',
    code: CURSOR_CODE,
    header: 'advanced',
  },
  {
    title: 'Configure your backend once',
    description:
      'Which backend every table talks to is a project setting: set it with configureTable at startup. Without it useDataTable throws a message that says so.',
    code: CONFIG_CODE,
    header: 'main.ts',
  },
  {
    title: 'Where to edit it',
    description: 'Files to touch when the list contract or parameter names change.',
    code: TYPES_CODE,
    header: 'files',
  },
  { title: 'Rules', description: 'What review expects.', items: RULES_ITEMS },
];

export const DOC_CONTENT: DocPageContent = {
  title: 'useDataTable: Deep Dive',
  description:
    'Everything about the table composable: what it replaces, every option, every returned value, filters, search, sorting, empty states, cursor pagination and the files that depend on it. The live examples are on the useDataTable page.',
  sections: SECTIONS,
};
