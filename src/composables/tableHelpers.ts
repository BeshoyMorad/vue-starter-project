import { computed, type ComputedRef, type Ref } from 'vue';
import { deriveTableStatus, type DataTableState, type TablePagination } from '@/lib/table';
import type { TableStateReturn } from './types';

// The parts `useDataTable` and `useDataInfiniteScroll` share, kept out of both so each stays short.

export interface TableStatusFlags {
  tableState: ComputedRef<DataTableState>;
  isEmpty: ComputedRef<boolean>;
  isSearchEmpty: ComputedRef<boolean>;
  isFilteredEmpty: ComputedRef<boolean>;
}

/** Which state to show (loading, error, rows or which empty message), plus a flag for each empty one. */
export function useTableStatus(
  rows: Readonly<Ref<unknown[]>>,
  query: { isLoading: Readonly<Ref<boolean>>; isError: Readonly<Ref<boolean>> },
  state: Pick<TableStateReturn, 'hasSearch' | 'hasFilters'>
): TableStatusFlags {
  const tableState = computed(() =>
    deriveTableStatus({
      rowCount: rows.value.length,
      isLoading: query.isLoading.value,
      isError: query.isError.value,
      hasSearch: state.hasSearch.value,
      hasFilters: state.hasFilters.value,
    })
  );

  return {
    tableState,
    isEmpty: computed(() => tableState.value === 'empty'),
    isSearchEmpty: computed(() => tableState.value === 'search-empty'),
    isFilteredEmpty: computed(() => tableState.value === 'filtered-empty'),
  };
}

export interface PageNavigation {
  goToNext: () => void;
  goToPrev: () => void;
  goToPage: (page: number) => void;
  changeLimit: (limit: number) => void;
}

/** Moves the table state the way the pagination allows: by page number or by cursor. */
export function usePageNavigation(
  pagination: Readonly<Ref<TablePagination | null>>,
  state: Pick<TableStateReturn, 'page' | 'cursor' | 'itemsPerPage'>
): PageNavigation {
  return {
    goToNext: () => {
      const current = pagination.value;
      if (!current?.hasNext) return;
      if (current.kind === 'cursor') state.cursor.value = current.nextCursor;
      else state.page.value = current.page + 1;
    },
    goToPrev: () => {
      const current = pagination.value;
      if (!current?.hasPrev) return;
      if (current.kind === 'cursor') state.cursor.value = current.prevCursor;
      else state.page.value = Math.max(1, current.page - 1);
    },
    goToPage: (page) => {
      if (pagination.value?.kind !== 'cursor') state.page.value = page;
    },
    changeLimit: (limit) => {
      state.itemsPerPage.value = limit;
    },
  };
}
