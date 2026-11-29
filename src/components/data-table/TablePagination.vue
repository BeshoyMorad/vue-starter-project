<script setup lang="ts">
  import { computed } from 'vue';
  import { Button, Icon } from '@/components';
  import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationFirst,
    PaginationItem,
    PaginationLast,
    PaginationNext,
    PaginationPrevious,
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
  } from '@/components';
  import { TEST_IDS } from '@/constants/testIds';
  import type { TablePagination } from '@/lib/table';
  import { fillLabel, mergeLabels } from '@/utils/labels';
  import { defaultTableLabels, type TableLabels } from './labels';

  // The table footer. It shows the controls the backend can support:
  // - numbered pages when the number of pages is known (`totalPages`, or `total`),
  // - previous and next otherwise (cursor lists, or a backend that only says "there is more").
  // The rows-per-page menu stays visible whenever there is pagination, so a bigger page that
  // fits every row can be made smaller again.

  interface Props {
    /** From `useDataTable` (always complete), or built by hand for static rows. */
    pagination?: TablePagination | null;
    limitOptions?: number[];
    /** Button text; defaults are English. */
    labels?: Partial<TableLabels>;
  }

  const props = withDefaults(defineProps<Props>(), {
    pagination: null,
    limitOptions: () => [10, 20, 30],
    labels: undefined,
  });

  const text = computed(() => mergeLabels(defaultTableLabels, props.labels));

  const emit = defineEmits<{
    (e: 'pageChange', page: number): void;
    (e: 'limitChange', limit: number): void;
    (e: 'next'): void;
    (e: 'prev'): void;
  }>();

  const numbered = computed(
    () => props.pagination?.kind === 'offset' && props.pagination.totalPages !== undefined
  );
  const hasPages = computed(() => {
    const p = props.pagination;
    if (!p) return false;
    return p.hasNext || p.hasPrev || (p.totalPages ?? 1) > 1;
  });
</script>

<template>
  <div v-if="pagination" class="mt-4 flex w-full items-center justify-between gap-4 p-3">
    <Pagination
      v-if="numbered && hasPages"
      v-slot="{ page }"
      :total="(pagination.totalPages ?? 1) * pagination.limit"
      :items-per-page="pagination.limit"
      :sibling-count="1"
      :show-edges="true"
      :page="pagination.page"
      @update:page="emit('pageChange', $event)"
    >
      <PaginationContent v-slot="{ items }">
        <PaginationFirst :aria-label="text.firstPage" />
        <PaginationPrevious :aria-label="text.previousPage" />

        <template v-for="(item, index) in items">
          <PaginationItem
            v-if="item.type === 'page'"
            :key="index"
            :value="item.value"
            :is-active="item.value === page"
            :aria-label="fillLabel(text.page, { page: item.value })"
          >
            {{ item.value }}
          </PaginationItem>
          <PaginationEllipsis v-else :key="item.type" :index="index" />
        </template>

        <PaginationNext :aria-label="text.nextPage" />
        <PaginationLast :aria-label="text.lastPage" />
      </PaginationContent>
    </Pagination>

    <div v-else-if="hasPages" class="flex items-center gap-2">
      <Button
        :test-id="TEST_IDS.table.pagination.previous"
        variant="ghost"
        size="sm"
        :disabled="!pagination.hasPrev"
        @click="emit('prev')"
      >
        <Icon icon="hugeicons--arrow-left-01" class="me-1 size-4 rtl:rotate-180" />
        {{ text.previous }}
      </Button>

      <Button
        :test-id="TEST_IDS.table.pagination.next"
        variant="ghost"
        size="sm"
        :disabled="!pagination.hasNext"
        @click="emit('next')"
      >
        {{ text.next }}
        <Icon icon="hugeicons--arrow-right-01" class="ms-1 size-4 rtl:rotate-180" />
      </Button>
    </div>

    <div class="text-text-default ms-auto flex items-center gap-2 text-sm">
      <span>{{ text.rowsPerPage }}</span>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button
            :test-id="TEST_IDS.table.pagination.limit"
            variant="ghost"
            size="sm"
            class="flex items-center gap-1"
          >
            <span>{{ pagination.limit }}</span>
            <Icon icon="hugeicons--arrow-down-01" class="size-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="start" class="min-w-0">
          <DropdownMenuItem
            v-for="option in limitOptions"
            :key="option"
            :test-id="`${TEST_IDS.table.pagination.limitOption}-${option}`"
            @click="emit('limitChange', option)"
          >
            {{ option }}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  </div>
</template>
