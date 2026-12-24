import type { ComputedRef, MaybeRefOrGetter, Ref } from 'vue';
import type { QueryStateConfig } from '@/lib/queryState';
import type { QueryKey, UseInfiniteQueryReturnType, UseQueryReturnType } from '@tanstack/vue-query';
import type {
  DataTableState,
  TableContract,
  TableFetcher,
  TablePagination,
  TableParams,
  TableQueryState,
} from '@/lib/table';

export type { DataTableState, TableParams } from '@/lib/table';

// ── Table State Types ─────────────────────────────────────────────────────────

export interface TableSort {
  sortKey?: string;
  order?: 'ASC' | 'DESC';
}

export interface TableStateOptions<TFilters extends object = object> {
  /** Save page, limit, search, sort, filters and the selected filter options in the URL. */
  urlState?: boolean | QueryStateConfig;
  query?: MaybeRefOrGetter<TFilters>;
  limit?: number;
  searchDebounce?: number;
  initialSearch?: string;
  initialFilters?: object;
  initialSort?: TableSort;
  paginationType?: 'offset' | 'cursor' | 'none';
  /** API contract: request param names and response shape. Defaults to `configureTable`'s. */
  contract?: TableContract;
}

export interface TableStateReturn<TFilters extends object = object> {
  search: Ref<string>;
  debouncedSearch: Ref<string>;
  isDebouncing: ComputedRef<boolean>;
  filters: Ref<TFilters>;
  setFilters: (newFilters: Partial<TFilters>) => void;
  clearFilters: () => void;
  /**
   * The option objects behind filter values (`{ id, name, logo }` of a company picked in an
   * infinite-scroll select), by filter name. They are saved in the URL with the filters, so a
   * shared link can fill the select without finding the option in a page of results.
   */
  selections: Ref<Record<string, unknown>>;
  /** Stores (or with `undefined`, an empty list, removes) the options behind one filter. */
  setSelection: (key: string, option: unknown) => void;
  /** What to pass a select as `initialOptions` for one filter. */
  selectionOf: <TOption = Record<string, unknown>>(key: string) => TOption | TOption[] | undefined;
  hasSearch: ComputedRef<boolean>;
  hasFilters: ComputedRef<boolean>;
  hasActiveFilters: ComputedRef<boolean>;
  itemsPerPage: Ref<number>;
  baseParams: ComputedRef<TableParams>;
  /** Builds params for the current state, with optional overrides (used for infinite paging). */
  buildParams: (overrides?: Partial<TableQueryState>) => TableParams;
  page: Ref<number>;
  cursor: Ref<string | null>;
  sortKey: Ref<string | undefined>;
  order: Ref<'ASC' | 'DESC' | undefined>;
  sort: (sorting: TableSort) => void;
}

// ── Data & Fetch Common Types ────────────────────────────────────────────────

export interface BaseDataFetchOptions<
  TFilters extends object = object,
  TEndpoint = string,
  TQueryKey = QueryKey,
> extends TableStateOptions<TFilters> {
  queryKey: TQueryKey;
  endpoint: TEndpoint;
  /** Transport: sends the request. Defaults to `configureTable`'s. */
  fetcher?: TableFetcher;
  queryOptions?: object;
  extractData?: (data: unknown) => unknown[];
}

export interface BaseDataQueryReturn<TData> {
  data: ComputedRef<TData[]>;
  /** Complete pagination for `Table` (see `resolvePagination`); null before the first response. */
  pagination: ComputedRef<TablePagination | null>;
  /** The backend's payload for the rows, for fields sent next to them. */
  extraData: ComputedRef<unknown>;
  isEmpty: ComputedRef<boolean>;
  isSearchEmpty: ComputedRef<boolean>;
  isFilteredEmpty: ComputedRef<boolean>;
  tableState: ComputedRef<DataTableState>;
  dynamicQueryKey: ComputedRef<QueryKey>;
  changeLimit: (limit: number) => void;
}

// ── useDataTable Types ───────────────────────────────────────────────────────

export type UseTableOptions<TFilters extends object = object> = BaseDataFetchOptions<
  TFilters,
  string,
  QueryKey
>;

export type UseDataTableReturn<
  TData,
  TFilters extends object = object,
  TError = Error,
> = TableStateReturn<TFilters> &
  BaseDataQueryReturn<TData> &
  Omit<UseQueryReturnType<unknown, TError>, 'data'> & {
    goToNext: () => void;
    goToPrev: () => void;
    goToPage: (page: number) => void;
  };

// ── useDataInfiniteScroll Types ──────────────────────────────────────────────

export type UseDataInfiniteScrollOptions<TFilters extends object = object> = BaseDataFetchOptions<
  TFilters,
  MaybeRefOrGetter<string>,
  MaybeRefOrGetter<QueryKey>
>;

export type UseDataInfiniteScrollReturn<
  TData,
  TFilters extends object = object,
  TError = Error,
> = TableStateReturn<TFilters> &
  BaseDataQueryReturn<TData> &
  Omit<UseInfiniteQueryReturnType<unknown, TError>, 'data' | 'hasNextPage'> & {
    hasMore: Ref<boolean>;
  };
