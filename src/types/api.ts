// The API response shapes the starter's default table contract and error helpers understand.
// They are plain exports, not globals: import what you use. A project with a different backend
// shape replaces this file (and the table contract), and nothing else assumes these names.
// Never redeclare these shapes elsewhere and never add an adapter that maps another shape onto them:
// edit the interfaces below once, run `pnpm type-check`, and fix every error it reports.

export interface ApiResponse<T = unknown> {
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  message: string;
  error?: string;
  statusCode: number;
  errors?: Record<string, string | string[]>;
}

/** Offset pagination meta. */
export interface Meta {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

/** Cursor pagination meta. */
export interface CursorMeta {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  nextCursor: string | null;
  previousCursor: string | null;
  limit: number;
}

export interface CursorPaginatedResponse<T = unknown> {
  data: T[];
  meta: CursorMeta;
}

export interface OffsetPaginatedResponse<T = unknown> {
  data: T[];
  meta: Meta;
}
