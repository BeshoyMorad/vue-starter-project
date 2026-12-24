import { onScopeDispose, watch, type Ref } from 'vue';
import { decodeQueryState, encodeQueryState, type ResolvedQueryState } from '@/lib/queryState';

interface SyncState<TFilters extends object> {
  search: Ref<string>;
  debouncedSearch: Ref<string>;
  itemsPerPage: Ref<number>;
  sortKey: Ref<string | undefined>;
  order: Ref<'ASC' | 'DESC' | undefined>;
  page: Ref<number>;
  cursor: Ref<string | null>;
  filters: Ref<TFilters>;
  selections: Ref<Record<string, unknown>>;
}

/**
 * Writes the table state to the URL whenever it changes (search after its debounce), and reads it
 * back when the URL changes from outside (the back button). What the URL does not say goes back to
 * `defaults`.
 */
// eslint-disable-next-line max-lines-per-function
export function useTableUrlSync<TFilters extends object>(
  url: ResolvedQueryState,
  state: SyncState<TFilters>,
  defaults: {
    limit: number;
    search: string;
    filters: object;
    sortKey?: string;
    order?: 'ASC' | 'DESC';
  },
  paginationType: 'offset' | 'cursor' | 'none'
): void {
  const codec = { prefix: url.prefix, maxLimit: url.maxLimit };
  const strip = (search: string) => search.replace(/^\?/, '');

  const write = () => {
    const current = url.adapter.read();
    const next = encodeQueryState(
      {
        page: url.page && paginationType === 'offset' ? state.page.value : undefined,
        cursor: url.page && paginationType === 'cursor' ? state.cursor.value : undefined,
        limit: state.itemsPerPage.value === defaults.limit ? undefined : state.itemsPerPage.value,
        search: state.debouncedSearch.value,
        sortKey: state.sortKey.value,
        order: state.order.value,
        filters: state.filters.value as Record<string, unknown>,
        selections: state.selections.value,
      },
      codec,
      current
    );
    if (next !== strip(current)) url.adapter.write(next);
  };

  watch(
    [
      state.debouncedSearch,
      state.itemsPerPage,
      state.sortKey,
      state.order,
      state.page,
      state.cursor,
      state.filters,
      state.selections,
    ],
    write,
    { deep: true }
  );

  const apply = () => {
    const saved = decodeQueryState(url.adapter.read(), codec);
    state.search.value = saved.search ?? defaults.search;
    state.itemsPerPage.value = saved.limit ?? defaults.limit;
    state.sortKey.value = saved.sortKey ?? defaults.sortKey;
    state.order.value = saved.order ?? defaults.order;
    state.filters.value = { ...defaults.filters, ...saved.filters } as TFilters;
    state.selections.value = saved.selections ?? {};
    state.page.value = saved.page ?? 1;
    state.cursor.value = saved.cursor ?? null;
  };
  const stop = url.adapter.subscribe?.(apply);
  if (stop) onScopeDispose(stop);
}
