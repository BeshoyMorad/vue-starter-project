import { computed, ref } from 'vue';
import { resolvePagination } from '@/lib/table';

import { allUsers } from '../constants/constants';

export function useTableCursorPagination() {
  const cursorLimit = ref(5);
  const cursorPage = ref(0);

  const users = computed(() => {
    const start = cursorPage.value * cursorLimit.value;

    return allUsers.slice(start, start + cursorLimit.value);
  });

  // A cursor backend reports only the cursors; resolvePagination turns them into the buttons.
  const pagination = computed(() => {
    const lastPage = Math.ceil(allUsers.length / cursorLimit.value) - 1;
    return resolvePagination(
      {
        nextCursor: cursorPage.value < lastPage ? `cursor-${cursorPage.value + 1}` : null,
        prevCursor: cursorPage.value > 0 ? `cursor-${cursorPage.value - 1}` : null,
      },
      { kind: 'cursor', page: 1, limit: cursorLimit.value, itemCount: users.value.length }
    );
  });

  function handleLimitChange(limit: number) {
    cursorLimit.value = limit;
    cursorPage.value = 0;
  }

  function handleNext() {
    if (pagination.value.hasNext) {
      cursorPage.value++;
    }
  }

  function handlePrevious() {
    if (pagination.value.hasPrev) {
      cursorPage.value--;
    }
  }

  return {
    users,
    pagination,
    handleLimitChange,
    handleNext,
    handlePrevious,
  };
}
