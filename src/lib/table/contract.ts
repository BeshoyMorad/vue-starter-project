import type { ReportedPagination, TableContract, TableParams, TableQueryState } from './types';

// A backend described as data: the names of its query params and where its response keeps the
// rows and the pagination facts. Anything left out uses the starter's own backend:
//
//   GET /users?page=2&limit=10&search=al&sortKey=name&order=ASC&filters[status]=active
//   { "data": [...], "meta": { "currentPage": 2, "itemsPerPage": 10, "totalItems": 42,
//     "totalPages": 5, "hasNextPage": true, "hasPreviousPage": true } }
//
// Example, a Django REST Framework backend:
//
//   createContract({
//     request: { limit: 'page_size', filters: 'flat' },
//     response: { items: 'results', total: 'count', hasNext: 'next', hasPrev: 'previous' },
//   });

/** A dotted path into the response (`meta.total`), or several tried in order. */
export type ResponsePath = string | readonly string[];

/** A param name, or `false` to not send that param at all. */
type ParamName = string | false;

export interface ContractRequestMapping {
  page?: ParamName;
  limit?: ParamName;
  search?: ParamName;
  sortKey?: ParamName;
  order?: ParamName;
  cursor?: ParamName;
  /** `bracket` sends `filters[status]=x`, `flat` sends `status=x`, or name the param yourself. */
  filters?: 'bracket' | 'flat' | ((key: string) => string);
  /** How the sort direction is written. Default `ASC` and `DESC`. */
  orderValues?: { asc: string; desc: string };
  /** Params that depend on the whole state, merged last (for example `ordering: '-name'`). */
  extra?: (state: TableQueryState) => Record<string, unknown>;
}

/** Where each fact lives in the response. Leave out what your backend does not send. */
export interface ContractResponseMapping {
  items?: ResponsePath;
  page?: ResponsePath;
  limit?: ResponsePath;
  total?: ResponsePath;
  totalPages?: ResponsePath;
  /** Any truthy value means there is a next page: a boolean, or a `next` url. */
  hasNext?: ResponsePath;
  hasPrev?: ResponsePath;
  nextCursor?: ResponsePath;
  prevCursor?: ResponsePath;
}

export interface ContractMapping {
  request?: ContractRequestMapping;
  response?: ContractResponseMapping;
}

const DEFAULT_REQUEST = {
  page: 'page',
  limit: 'limit',
  search: 'search',
  sortKey: 'sortKey',
  order: 'order',
  cursor: 'cursor',
} as const;

const DEFAULT_RESPONSE: Required<ContractResponseMapping> = {
  items: 'data',
  page: 'meta.currentPage',
  limit: ['meta.itemsPerPage', 'meta.limit'],
  total: 'meta.totalItems',
  totalPages: 'meta.totalPages',
  hasNext: 'meta.hasNextPage',
  hasPrev: 'meta.hasPreviousPage',
  nextCursor: 'meta.nextCursor',
  prevCursor: 'meta.previousCursor',
};

/** The first path that holds a value. */
function read(source: unknown, path: ResponsePath): unknown {
  for (const candidate of typeof path === 'string' ? [path] : path) {
    const value = candidate.split('.').reduce<unknown>((node, key) => {
      if (node === null || typeof node !== 'object') return undefined;
      return Reflect.get(node, key);
    }, source);
    if (value !== undefined && value !== null) return value;
  }
  return undefined;
}

function asNumber(value: unknown): number | undefined {
  const parsed = typeof value === 'string' ? Number(value) : value;
  return typeof parsed === 'number' && Number.isFinite(parsed) ? parsed : undefined;
}

const asFlag = (value: unknown): boolean | undefined =>
  value === undefined ? undefined : Boolean(value);

const asCursor = (value: unknown): string | undefined =>
  value === undefined ? undefined : String(value);

/** Only the facts the backend sent; `resolvePagination` fills in the rest. */
function readPagination(raw: unknown, response: Required<ContractResponseMapping>) {
  const reported: ReportedPagination = {
    page: asNumber(read(raw, response.page)),
    limit: asNumber(read(raw, response.limit)),
    total: asNumber(read(raw, response.total)),
    totalPages: asNumber(read(raw, response.totalPages)),
    hasNext: asFlag(read(raw, response.hasNext)),
    hasPrev: asFlag(read(raw, response.hasPrev)),
    nextCursor: asCursor(read(raw, response.nextCursor)),
    prevCursor: asCursor(read(raw, response.prevCursor)),
  };
  return Object.fromEntries(
    Object.entries(reported).filter(([, value]) => value !== undefined)
  ) as ReportedPagination;
}

/** False and 0 are real filter values; null, undefined and '' are not. */
const isSendable = (value: unknown) => value !== undefined && value !== null && value !== '';

function filterNamer(filters: ContractRequestMapping['filters']): (key: string) => string {
  if (typeof filters === 'function') return filters;
  return filters === 'flat' ? (key) => key : (key) => `filters[${key}]`;
}

function buildParams(state: TableQueryState, request: ContractRequestMapping): TableParams {
  const names = { ...DEFAULT_REQUEST, ...request };
  const orderValues = request.orderValues ?? { asc: 'ASC', desc: 'DESC' };
  const filterName = filterNamer(request.filters);
  const params: TableParams = {};
  const put = (name: ParamName, value: unknown) => {
    if (name !== false && isSendable(value)) params[name] = value;
  };

  put(names.search, state.search);
  put(names.limit, state.limit);
  put(names.sortKey, state.sortKey);
  put(names.order, state.order && orderValues[state.order === 'ASC' ? 'asc' : 'desc']);
  Object.assign(params, state.extra ?? {});
  Object.entries(state.filters).forEach(([key, value]) => put(filterName(key), value));

  if (state.paginationType === 'cursor') put(names.cursor, state.cursor);
  else if (state.paginationType === 'offset') put(names.page, state.page);

  Object.assign(params, request.extra?.(state) ?? {});
  return params;
}

/** Builds a `TableContract`. With no argument it speaks the starter's backend (see above). */
export function createContract(mapping: ContractMapping = {}): TableContract {
  const request = mapping.request ?? {};
  const response = { ...DEFAULT_RESPONSE, ...mapping.response };

  return {
    toParams: (state) => buildParams(state, request),

    fromResponse<TItem>(raw: unknown, extractItems?: (payload: unknown) => unknown[]) {
      const payload = read(raw, response.items);
      const rows = payload == null ? [] : extractItems ? extractItems(payload) : payload;

      return {
        items: (Array.isArray(rows) ? rows : []) as TItem[],
        pagination: readPagination(raw, response),
        payload: payload ?? null,
      };
    },
  };
}
