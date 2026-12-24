import { computed, toValue } from 'vue';
import { keepPreviousData, useInfiniteQuery } from '@tanstack/vue-query';
import {
  resolvePagination,
  resolveTableContract,
  resolveTableFetcher,
  type TablePage,
} from '@/lib/table';
import { usePageNavigation, useTableStatus } from './tableHelpers';
import { useTableState } from './useTableState';
import type { UseDataInfiniteScrollOptions, UseDataInfiniteScrollReturn } from './types';

/**
 * An infinite list backed by TanStack Query. Same `fetcher`, `contract` and options as
 * `useDataTable`. Offset lists ask for page 2, 3, ... by counting, so the backend does not have
 * to report the current page; cursor lists follow the cursor it returns.
 */
// eslint-disable-next-line max-lines-per-function -- most of it is one useInfiniteQuery options object
export function useDataInfiniteScroll<
  TData = unknown,
  TFilters extends object = object,
  TError = Error,
>(
  options: UseDataInfiniteScrollOptions<TFilters>
): UseDataInfiniteScrollReturn<TData, TFilters, TError> {
  const contract = resolveTableContract(options.contract);
  const fetcher = resolveTableFetcher(options.fetcher);
  // An infinite list has no page to share: the rest of the state is saved in the URL.
  const urlState = options.urlState
    ? { ...(options.urlState === true ? {} : options.urlState), page: false }
    : undefined;
  const state = useTableState<TFilters>({ ...options, contract, urlState });
  const kind = options.paginationType === 'cursor' ? 'cursor' : 'offset';

  const dynamicQueryKey = computed(() => [
    ...toValue(options.queryKey),
    'infinite',
    state.baseParams.value,
  ]);

  const readPage = (raw: unknown) => contract.fromResponse<TData>(raw, options.extractData);
  const paginationOf = (page: TablePage<TData>, pageParam: unknown) =>
    resolvePagination(page.pagination, {
      kind,
      page: typeof pageParam === 'number' ? pageParam : 1,
      limit: state.itemsPerPage.value,
      itemCount: page.items.length,
    });

  const {
    data: rawPages,
    fetchNextPage,
    hasNextPage,
    ...query
  } = useInfiniteQuery<unknown, TError>({
    queryKey: dynamicQueryKey,
    queryFn: ({ pageParam }) =>
      fetcher(
        toValue(options.endpoint),
        state.buildParams(
          kind === 'cursor'
            ? { cursor: typeof pageParam === 'string' ? pageParam : null }
            : { page: typeof pageParam === 'number' ? pageParam : 1 }
        )
      ),
    getNextPageParam: (lastPage, _allPages, lastPageParam) => {
      const pagination = paginationOf(readPage(lastPage), lastPageParam);
      if (!pagination.hasNext) return undefined;
      if (kind === 'cursor') return pagination.nextCursor ?? undefined;
      return pagination.page + 1;
    },
    initialPageParam: kind === 'cursor' ? null : 1,
    placeholderData: keepPreviousData,
    staleTime: 0,
    ...(options.queryOptions ?? {}),
  });

  const pages = computed(() => rawPages.value?.pages.map(readPage) ?? []);
  const data = computed<TData[]>(() => pages.value.flatMap((p) => p.items));
  const extraData = computed(() => pages.value.at(0)?.payload ?? null);
  const pagination = computed(() => {
    const last = pages.value.at(-1);
    const params = rawPages.value?.pageParams;
    return last ? paginationOf(last, params?.at(-1)) : null;
  });

  return {
    ...state,
    ...query,
    dynamicQueryKey,
    data,
    pagination,
    extraData,
    ...useTableStatus(data, query, state),
    changeLimit: usePageNavigation(pagination, state).changeLimit,
    fetchNextPage,
    hasMore: hasNextPage,
  };
}
