import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';

/**
 * Table state in a URL, so a link opens the same page, search, sort and filters.
 *
 * Plain values stay readable (`?page=2&limit=20&search=ana`). Filters and the selected options
 * behind them (`{ id, name, logo }` of a company picked in an infinite-scroll select) are JSON
 * compressed with lz-string into one param each, so a link carries them without a request.
 * The URL is input from anyone: decoding never throws, caps sizes and drops unsafe keys.
 */

export interface QueryStateValues {
  page?: number;
  limit?: number;
  search?: string;
  sortKey?: string;
  order?: 'ASC' | 'DESC';
  cursor?: string | null;
  filters?: Record<string, unknown>;
  /** The options behind filter values, by filter name: what a select needs to show the value. */
  selections?: Record<string, unknown>;
}

export interface QueryStateOptions {
  /** Prepended to every param name, so two tables on one page do not collide. */
  prefix?: string;
  /** Largest compressed param read back, in characters. Default 8000. */
  maxLength?: number;
  /** Largest `limit` read back. Default 200. */
  maxLimit?: number;
}

/** Reads and writes the query string of the page: `window.location` by default, a router when given. */
export interface QueryStateAdapter {
  /** The current query string, with or without the leading `?`. */
  read: () => string;
  /** Replaces the query string (without `?`). */
  write: (search: string) => void;
  /** Calls back when the URL changes from outside (back button). Returns the unsubscribe. */
  subscribe?: (onChange: () => void) => () => void;
}

const KEYS = {
  page: 'page',
  limit: 'limit',
  search: 'search',
  sortKey: 'sortKey',
  order: 'order',
  cursor: 'cursor',
  filters: 'f',
  selections: 's',
} as const;

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_DEPTH = 6;
const MAX_PAGE = 1_000_000;
const MAX_TEXT = 500;

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** A copy without unsafe keys and without anything nested deeper than `MAX_DEPTH`. Functions never survive JSON. */
function sanitize(value: unknown, depth = 0): unknown {
  if (depth > MAX_DEPTH) return undefined;
  if (Array.isArray(value)) return value.map((entry) => sanitize(entry, depth + 1));
  if (isPlainObject(value)) {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      if (!UNSAFE_KEYS.has(key)) out[key] = sanitize(entry, depth + 1);
    }
    return out;
  }
  return value;
}

const isEmpty = (value: unknown): boolean =>
  value === undefined ||
  value === null ||
  value === '' ||
  (Array.isArray(value) && value.length === 0) ||
  (isPlainObject(value) && Object.keys(value).length === 0);

/** Compresses JSON for a URL. Null when there is nothing to store. */
export function packQueryValue(value: unknown): string | null {
  return isEmpty(value) ? null : compressToEncodedURIComponent(JSON.stringify(value));
}

/** The reverse of `packQueryValue`. Undefined for anything that is not a plain object, is too long or does not parse. */
export function unpackQueryValue(
  packed: string | null | undefined,
  maxLength = 8000
): Record<string, unknown> | undefined {
  if (!packed || packed.length > maxLength) return undefined;
  try {
    const json = decompressFromEncodedURIComponent(packed);
    if (!json || json.length > maxLength * 8) return undefined;
    const parsed: unknown = JSON.parse(json);
    return isPlainObject(parsed) ? (sanitize(parsed) as Record<string, unknown>) : undefined;
  } catch {
    return undefined;
  }
}

const toPositiveInt = (raw: string | null, max: number): number | undefined => {
  if (raw === null || !/^\d{1,9}$/.test(raw)) return undefined;
  const value = Number(raw);
  return value >= 1 ? Math.min(value, max) : undefined;
};

/** The state a query string holds. Anything missing or invalid is left out. */
export function decodeQueryState(
  search: string,
  options: QueryStateOptions = {}
): QueryStateValues {
  const { prefix = '', maxLength = 8000, maxLimit = 200 } = options;
  const params = new URLSearchParams(search);
  const get = (key: keyof typeof KEYS) => params.get(`${prefix}${KEYS[key]}`);
  const state: QueryStateValues = {};

  const page = toPositiveInt(get('page'), MAX_PAGE);
  if (page) state.page = page;
  const limit = toPositiveInt(get('limit'), maxLimit);
  if (limit) state.limit = limit;
  const text = get('search');
  if (text?.trim()) state.search = text.slice(0, MAX_TEXT);
  const sortKey = get('sortKey');
  if (sortKey?.trim()) state.sortKey = sortKey.slice(0, MAX_TEXT);
  const order = get('order');
  if (order === 'ASC' || order === 'DESC') state.order = order;
  const cursor = get('cursor');
  if (cursor) state.cursor = cursor.slice(0, MAX_TEXT);
  const filters = unpackQueryValue(get('filters'), maxLength);
  if (filters) state.filters = filters;
  const selections = unpackQueryValue(get('selections'), maxLength);
  if (selections) state.selections = selections;
  return state;
}

/**
 * `current` with this table's params replaced by `values`. Params of other things in the URL stay.
 * Defaults (page 1) and empty values are left out, so the clean URL is the default state.
 */
export function encodeQueryState(
  values: QueryStateValues,
  options: QueryStateOptions = {},
  current = ''
): string {
  const { prefix = '' } = options;
  const params = new URLSearchParams(current);
  for (const key of Object.values(KEYS)) params.delete(`${prefix}${key}`);
  const set = (key: keyof typeof KEYS, value: string | number | null | undefined) => {
    if (value !== undefined && value !== null && value !== '')
      params.set(`${prefix}${KEYS[key]}`, String(value));
  };

  if (values.page && values.page > 1) set('page', values.page);
  set('limit', values.limit);
  set('search', values.search?.trim() ? values.search : undefined);
  set('sortKey', values.sortKey);
  set('order', values.sortKey ? values.order : undefined);
  set('cursor', values.cursor);
  set('filters', packQueryValue(values.filters));
  set('selections', packQueryValue(values.selections));
  return params.toString();
}

/** `window.location` + `history.replaceState`. Keeps `history.state`, so a router keeps working. */
export const windowAdapter: QueryStateAdapter = {
  read: () => (typeof window === 'undefined' ? '' : window.location.search),
  write: (search) => {
    if (typeof window === 'undefined') return;
    const { pathname, hash } = window.location;
    window.history.replaceState(
      window.history.state,
      '',
      `${pathname}${search ? `?${search}` : ''}${hash}`
    );
  },
  subscribe: (onChange) => {
    if (typeof window === 'undefined') return () => undefined;
    window.addEventListener('popstate', onChange);
    return () => window.removeEventListener('popstate', onChange);
  },
};

/** What a table asks of the URL: `true`, or these options. */
export interface QueryStateConfig {
  /** Prepended to the param names, for two tables on one page. */
  prefix?: string;
  /** Where the query string lives. Defaults to `windowAdapter`; pass one for your router. */
  adapter?: QueryStateAdapter;
  /** Keep the page in the URL. Defaults to true. */
  page?: boolean;
  /** Largest `limit` accepted from a URL. Defaults to 200. */
  maxLimit?: number;
}

export interface ResolvedQueryState {
  prefix: string;
  adapter: QueryStateAdapter;
  page: boolean;
  maxLimit: number;
}

/** `true` or an options object with the defaults filled in. Null when the URL is not used. */
export function resolveQueryState(
  option: boolean | QueryStateConfig | undefined
): ResolvedQueryState | null {
  if (!option) return null;
  const given = option === true ? {} : option;
  return {
    prefix: given.prefix ?? '',
    adapter: given.adapter ?? windowAdapter,
    page: given.page ?? true,
    maxLimit: given.maxLimit ?? 200,
  };
}

/** What the URL says now. Empty when the URL is not used. */
export const readQueryState = (resolved: ResolvedQueryState | null): QueryStateValues =>
  resolved
    ? decodeQueryState(resolved.adapter.read(), {
        prefix: resolved.prefix,
        maxLimit: resolved.maxLimit,
      })
    : {};
