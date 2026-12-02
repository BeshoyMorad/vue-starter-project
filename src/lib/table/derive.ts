import type { DataTableState, ReportedPagination, TablePagination } from './types';

// Pure facts about a table, worked out from the query and the response. No Vue, no fetching.

export interface PaginationContext {
  kind: 'offset' | 'cursor';
  /** The page the table asked for. */
  page: number;
  /** The page size the table asked for. */
  limit: number;
  /** Rows in this response. A full page is the last hint left when nothing else is reported. */
  itemCount: number;
}

/**
 * Fills the gaps in what the backend reported. What the backend states always wins; otherwise:
 * `page` and `limit` are what the table asked for, `totalPages` comes from `total / limit`, and
 * `hasNext` comes from the cursor, from `page < totalPages`, or from a full page of rows.
 */
export function resolvePagination(
  reported: ReportedPagination,
  context: PaginationContext
): TablePagination {
  const page = reported.page ?? context.page;
  const limit = reported.limit ?? context.limit;
  const total = reported.total;
  const totalPages =
    reported.totalPages ??
    (total !== undefined && limit > 0 ? Math.max(1, Math.ceil(total / limit)) : undefined);
  const nextCursor = reported.nextCursor ?? null;
  const prevCursor = reported.prevCursor ?? null;

  const isCursor = context.kind === 'cursor';
  const hasNext =
    reported.hasNext ??
    (isCursor
      ? nextCursor !== null
      : totalPages !== undefined
        ? page < totalPages
        : context.itemCount >= limit);
  const hasPrev = reported.hasPrev ?? (isCursor ? prevCursor !== null : page > 1);

  return {
    kind: context.kind,
    page,
    limit,
    total,
    totalPages,
    hasNext,
    hasPrev,
    nextCursor,
    prevCursor,
  };
}

export interface TableStatusInput {
  rowCount: number;
  isLoading: boolean;
  isError: boolean;
  hasSearch: boolean;
  hasFilters: boolean;
}

/** The table's display state: which of loading, error, rows or which empty message to show. */
export function deriveTableStatus(input: TableStatusInput): DataTableState {
  const { rowCount, isLoading, isError, hasSearch, hasFilters } = input;
  if (isLoading) return 'loading';
  if (isError) return 'error';
  if (rowCount > 0) return 'success';
  if (hasFilters) return 'filtered-empty';
  if (hasSearch) return 'search-empty';
  return 'empty';
}
