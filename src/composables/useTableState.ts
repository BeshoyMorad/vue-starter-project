import { refDebounced } from '@vueuse/core';
import { computed, ref, toValue, watch, type Ref } from 'vue';
import { resolveTableContract, type TableParams, type TableQueryState } from '@/lib/table';
import type { TableSort, TableStateOptions, TableStateReturn } from './types';
import { readQueryState, resolveQueryState } from '@/lib/queryState';
import { useTableUrlSync } from './useTableUrlSync';

// eslint-disable-next-line max-lines-per-function
export function useTableState<TFilters extends object>(
  options: TableStateOptions<TFilters>
): TableStateReturn<TFilters> {
  const {
    query,
    limit = 10,
    searchDebounce = 500,
    initialSearch = '',
    initialFilters = {},
    initialSort = {},
    paginationType = 'offset',
  } = options;
  const contract = resolveTableContract(options.contract);
  // What a shared link says beats the initial options.
  const url = resolveQueryState(options.urlState);
  const saved = readQueryState(url);

  const search = ref(saved.search ?? initialSearch);
  const debouncedSearch = refDebounced(search, searchDebounce);
  const isDebouncing = computed(() => search.value !== debouncedSearch.value);

  const filters = ref<TFilters>({
    ...initialFilters,
    ...saved.filters,
  } as TFilters);

  // The options behind filter values (see `TableStateReturn.selections`).
  const selections = ref<Record<string, unknown>>({ ...saved.selections });
  const setSelection = (key: string, option: unknown) => {
    const empty =
      option === undefined || option === null || (Array.isArray(option) && !option.length);
    if (empty) {
      if (!(key in selections.value)) return;
      selections.value = Object.fromEntries(
        Object.entries(selections.value).filter(([name]) => name !== key)
      );
    } else {
      selections.value = { ...selections.value, [key]: option };
    }
  };
  const selectionOf = <TOption = Record<string, unknown>>(key: string) =>
    selections.value[key] as TOption | TOption[] | undefined;

  const setFilters = (newFilters: Partial<TFilters>) => {
    if (Object.keys(newFilters).length === 0) {
      filters.value = {} as TFilters;
      selections.value = {};
    } else {
      filters.value = { ...filters.value, ...newFilters } as TFilters;
    }
  };

  const clearFilters = () => {
    filters.value = {} as TFilters;
    selections.value = {};
  };

  // A selection only makes sense while its filter has a value.
  watch(
    filters,
    (current) => {
      for (const key of Object.keys(selections.value)) {
        const value = (current as Record<string, unknown>)[key];
        if (
          value === undefined ||
          value === null ||
          value === '' ||
          (Array.isArray(value) && !value.length)
        ) {
          setSelection(key, undefined);
        }
      }
    },
    { deep: true }
  );

  const itemsPerPage = ref(saved.limit ?? limit);

  const sortKey = ref<string | undefined>(saved.sortKey ?? initialSort.sortKey);
  const order = ref<'ASC' | 'DESC' | undefined>(saved.order ?? initialSort.order);

  const sort = (sorting: TableSort) => {
    sortKey.value = sorting.sortKey;
    order.value = sorting.order;
  };

  // Pagination states
  const page = ref(paginationType === 'offset' && url?.page ? (saved.page ?? 1) : 1);
  const cursor = ref<string | null>(
    paginationType === 'cursor' && url?.page ? (saved.cursor ?? null) : null
  );

  // Reset pagination when search, filters, itemsPerPage, or sorting change
  watch(
    [debouncedSearch, filters, itemsPerPage, sortKey, order],
    () => {
      page.value = 1;
      cursor.value = null;
    },
    { deep: true }
  );

  if (url) {
    useTableUrlSync(
      url,
      { search, debouncedSearch, itemsPerPage, sortKey, order, page, cursor, filters, selections },
      { limit, search: initialSearch, filters: initialFilters, ...initialSort },
      paginationType
    );
  }

  const snapshot = (): TableQueryState => ({
    search: debouncedSearch.value || undefined,
    limit: itemsPerPage.value,
    sortKey: sortKey.value || undefined,
    order: order.value || undefined,
    filters: filters.value as Record<string, unknown>,
    page: page.value,
    cursor: cursor.value,
    paginationType,
    extra: query ? toValue(query) : undefined,
  });

  const buildParams = (overrides: Partial<TableQueryState> = {}): TableParams =>
    contract.toParams({ ...snapshot(), ...overrides });

  const baseParams = computed<TableParams>(() => buildParams());

  const hasSearch = computed(() => {
    return search.value.trim().length > 0 || debouncedSearch.value.trim().length > 0;
  });

  const hasFilters = computed(() => {
    const filterEntries = Object.entries(filters.value as Record<string, unknown>);
    return filterEntries.some(([_, val]) => {
      if (val === undefined || val === null || val === '') return false;
      if (Array.isArray(val)) return val.length > 0;
      if (typeof val === 'object') return Object.keys(val as object).length > 0;
      return true;
    });
  });

  const hasActiveFilters = computed(() => hasSearch.value || hasFilters.value);

  return {
    search,
    debouncedSearch,
    isDebouncing,
    filters: filters as Ref<TFilters>,
    setFilters,
    clearFilters,
    selections,
    setSelection,
    selectionOf,
    hasSearch,
    hasFilters,
    hasActiveFilters,
    itemsPerPage,
    baseParams,
    buildParams,
    page,
    cursor,
    sortKey,
    order,
    sort,
  };
}
