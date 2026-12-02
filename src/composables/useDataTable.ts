import { keepPreviousData, useQuery } from '@tanstack/vue-query';
import { computed } from 'vue';
import { resolvePagination, resolveTableContract, resolveTableFetcher } from '@/lib/table';
import { usePageNavigation, useTableStatus } from './tableHelpers';
import { useTableState } from './useTableState';
import type { UseTableOptions, UseDataTableReturn } from './types';

/**
 * A paginated table backed by TanStack Query.
 *
 * - The request params and the response shape come from the contract, the HTTP call from the
 *   fetcher. Both are set once with `configureTable` unless this call passes its own.
 * - `pagination` is always complete (see `resolvePagination`), whatever subset the backend sends.
 * - Pass `data`, `pagination` and the state flags to `Table`, and wire its events to the
 *   `goTo*` and `changeLimit` functions.
 */
export function useDataTable<TData = unknown, TFilters extends object = object, TError = Error>(
  options: UseTableOptions<TFilters>
): UseDataTableReturn<TData, TFilters, TError> {
  const contract = resolveTableContract(options.contract);
  const fetcher = resolveTableFetcher(options.fetcher);
  const paginationType = options.paginationType ?? 'offset';
  const state = useTableState<TFilters>({ ...options, contract });

  const dynamicQueryKey = computed(() => [...options.queryKey, state.baseParams.value]);

  const { data: rawResponse, ...query } = useQuery<unknown, TError>({
    queryKey: dynamicQueryKey,
    queryFn: () => fetcher(options.endpoint, state.baseParams.value),
    staleTime: 0,
    placeholderData: keepPreviousData,
    ...(options.queryOptions ?? {}),
  });

  const page = computed(() =>
    rawResponse.value == null
      ? null
      : contract.fromResponse<TData>(rawResponse.value, options.extractData)
  );

  const data = computed<TData[]>(() => page.value?.items ?? []);
  const extraData = computed(() => page.value?.payload ?? null);

  const pagination = computed(() => {
    if (!page.value || paginationType === 'none') return null;
    return resolvePagination(page.value.pagination, {
      kind: paginationType,
      page: state.page.value,
      limit: state.itemsPerPage.value,
      itemCount: page.value.items.length,
    });
  });

  return {
    ...state,
    ...query,
    dynamicQueryKey,
    data,
    pagination,
    extraData,
    ...useTableStatus(data, query, state),
    ...usePageNavigation(pagination, state),
  };
}
