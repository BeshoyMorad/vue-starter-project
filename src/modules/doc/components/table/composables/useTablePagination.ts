import { computed, ref } from 'vue';
import { resolvePagination } from '@/lib/table';

import { allUsers } from '../constants/constants';

export function useTablePagination() {
  const currentPage = ref(1);
  const itemsPerPage = ref(5);

  const users = computed(() => {
    const start = (currentPage.value - 1) * itemsPerPage.value;
    const end = start + itemsPerPage.value;

    return allUsers.slice(start, end);
  });

  // Static rows report only the total; resolvePagination works out the pages and the buttons.
  const pagination = computed(() =>
    resolvePagination(
      { total: allUsers.length },
      {
        kind: 'offset',
        page: currentPage.value,
        limit: itemsPerPage.value,
        itemCount: users.value.length,
      }
    )
  );

  function handlePageChange(page: number) {
    currentPage.value = page;
  }

  function handleLimitChange(limit: number) {
    itemsPerPage.value = limit;
    currentPage.value = 1;
  }

  return {
    users,
    pagination,
    handlePageChange,
    handleLimitChange,
  };
}
