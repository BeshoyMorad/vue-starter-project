<script setup lang="ts" generic="TRow">
  import { computed } from 'vue';
  import { cn } from '@/utils';
  import { mergeLabels } from '@/utils/labels';
  import { defaultTableLabels, type TableLabels } from './labels';
  import { type ColumnDef } from '@tanstack/vue-table';
  import { Skeleton, EmptyPlaceholder, ErrorPlaceholder } from '@/components';
  import {
    Table,
    TableHeader,
    TableRow as UITableRow,
    TableCell,
    TableBody,
  } from '@/components/ui/table';
  import TableHead from './TableHead.vue';
  import TableRow from './TableRow.vue';
  import TablePagination from './TablePagination.vue';
  import { useTableRowClick } from './useTableRowClick';
  import { useDataTableState } from './useDataTableState';
  import type { TablePagination as TablePaginationState } from '@/lib/table';

  interface Props {
    columns: ColumnDef<TRow, unknown>[];
    value: TRow[];
    loading?: boolean;
    skeletonRows?: number;
    /** From `useDataTable`. Leave it out for a table without pagination. */
    pagination?: TablePaginationState | null;
    limitOptions?: number[];
    clickable?: boolean;
    isFilteredEmpty?: boolean;
    isSearchEmpty?: boolean;
    isError?: boolean;
    /** Empty-state text; defaults are English. */
    labels?: Partial<TableLabels>;
    errorAction?: () => void;
  }

  const props = defineProps<Props>();
  const text = computed(() => mergeLabels(defaultTableLabels, props.labels));
  const emit = defineEmits<{
    (e: 'sort', sorting: { sortKey?: string; order?: 'ASC' | 'DESC' }): void;
    (e: 'pageChange', page: number): void;
    (e: 'limitChange', limit: number): void;
    (e: 'next'): void;
    (e: 'prev'): void;
    (e: 'rowClick', row: TRow): void;
  }>();

  const { isRowClickable, handleRowClick } = useTableRowClick<TRow>(
    () => props.clickable || false,
    (row) => emit('rowClick', row)
  );

  const { table } = useDataTableState<TRow>({
    value: () => props.value,
    columns: () => props.columns,
    onSort: (sorting) => emit('sort', sorting),
  });
</script>

<template>
  <Table container-class="rounded-md relative w-full">
    <TableHeader>
      <TableHead :table="table" />
    </TableHeader>

    <TableBody>
      <UITableRow v-if="isError">
        <TableCell :colspan="columns.length">
          <ErrorPlaceholder
            :title="text.errorTitle"
            :description="text.errorDescription"
            :button-label="text.retry"
            :button-action="errorAction"
          />
        </TableCell>
      </UITableRow>

      <template v-else-if="loading">
        <UITableRow v-for="i in skeletonRows ?? 10" :key="`skeleton-row-${i}`">
          <TableCell v-for="(_, index) in columns.length" :key="`skeleton-col-${index}`">
            <Skeleton class="h-4 w-[60%]" />
          </TableCell>
        </UITableRow>
      </template>

      <template v-else-if="table.getRowModel().rows?.length">
        <TableRow
          v-for="(row, index) in table.getRowModel().rows"
          :key="row.id"
          :row="row"
          :index="index"
          :class="cn(isRowClickable && 'hover:bg-default-hovered cursor-pointer transition-colors')"
          @click="handleRowClick(row.original, $event)"
        />
      </template>

      <UITableRow v-else-if="!loading">
        <TableCell :colspan="columns.length">
          <slot name="empty">
            <EmptyPlaceholder
              v-if="isSearchEmpty"
              icon="hugeicons--search-remove"
              :title="text.noResultsTitle"
              :description="text.noSearchResults"
            />

            <EmptyPlaceholder
              v-else-if="isFilteredEmpty"
              icon="hugeicons--search-remove"
              :title="text.noResultsTitle"
              :description="text.noFilterResults"
            />

            <EmptyPlaceholder v-else icon="hugeicons--search-remove" />
          </slot>
        </TableCell>
      </UITableRow>
    </TableBody>

    <template v-if="!isError" #footer>
      <TablePagination
        :pagination="pagination"
        :limit-options="limitOptions"
        :labels="text"
        @page-change="emit('pageChange', $event)"
        @limit-change="emit('limitChange', $event)"
        @next="emit('next')"
        @prev="emit('prev')"
      />
    </template>
  </Table>
</template>
