// Headless table types. This folder must not import Vue, TanStack, Axios or any app code:
// it is the part of the table stack that survives swapping the HTTP client, the query
// library or the backend.

/** `offset`: numbered pages. `cursor`: the backend hands out next/previous cursors. `none`: one page. */
export type PaginationType = 'offset' | 'cursor' | 'none';

/**
 * Query parameters sent to the backend. The typed keys are the default contract's names; a
 * contract with other names (`page_size`, `ordering`) sends them through the index signature.
 */
export interface TableParams {
  page?: number;
  cursor?: string;
  limit?: number;
  search?: string;
  sortKey?: string;
  order?: string;
  [key: string]: unknown;
}

/**
 * What a backend says about pagination. Every field is optional: backends report different
 * subsets (only `total`, only `totalPages`, only a `next` link, only cursors), and
 * `resolvePagination` works out the rest from what the table asked for.
 */
export interface ReportedPagination {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  hasNext?: boolean;
  hasPrev?: boolean;
  nextCursor?: string | null;
  prevCursor?: string | null;
}

/** Complete pagination, ready for the UI: the gaps in `ReportedPagination` filled in. */
export interface TablePagination {
  kind: 'offset' | 'cursor';
  page: number;
  limit: number;
  /** Only when the backend reports it. */
  total?: number;
  /** Reported, or worked out from `total` and `limit`. Without it the UI shows previous/next only. */
  totalPages?: number;
  hasNext: boolean;
  hasPrev: boolean;
  nextCursor: string | null;
  prevCursor: string | null;
}

/** One response, read by a `TableContract`. */
export interface TablePage<TItem = unknown> {
  items: TItem[];
  pagination: ReportedPagination;
  /** The backend's payload for the rows, before row extraction (for extra fields next to the rows). */
  payload: unknown;
}

/** Everything a contract needs to build a request, taken from the table state. */
export interface TableQueryState {
  search?: string;
  limit: number;
  sortKey?: string;
  order?: 'ASC' | 'DESC';
  filters: Record<string, unknown>;
  page: number;
  cursor: string | null;
  paginationType: PaginationType;
  /** Extra params merged after the built-in ones (the `query` option). */
  extra?: object;
}

/** How a table talks to one backend: the request params it sends and how it reads the response. */
export interface TableContract {
  toParams: (state: TableQueryState) => TableParams;
  fromResponse: <TItem = unknown>(
    raw: unknown,
    extractItems?: (payload: unknown) => unknown[]
  ) => TablePage<TItem>;
}

/** Transport: sends the request. Swap it to use Axios, ofetch, fetch or anything else. */
export type TableFetcher = (endpoint: string, params: TableParams) => Promise<unknown>;

export type DataTableState =
  | 'loading'
  | 'empty'
  | 'search-empty'
  | 'filtered-empty'
  | 'success'
  | 'error';
