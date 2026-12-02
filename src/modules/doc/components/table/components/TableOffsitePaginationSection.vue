<script setup lang="ts">
  import type { ColumnDef } from '@tanstack/vue-table';

  import { Table } from '@/components';
  import Card from '@/components/card/ExampleCard.vue';
  import { useI18n } from 'vue-i18n';

  import { TABLE_PAGINATION } from '../constants/constants';
  import { useTablePagination } from '../composables/useTablePagination';

  import { useTableLabels } from '@/composables/useTableLabels';

  const tableLabels = useTableLabels();
  interface User {
    id: number;
    name: string;
    email: string;
    role: string;
  }

  const { t } = useI18n();

  const columns: ColumnDef<User, unknown>[] = [
    {
      accessorKey: 'name',
      header: 'Name',
    },
    {
      accessorKey: 'email',
      header: 'Email',
    },
    {
      accessorKey: 'role',
      header: 'Role',
    },
  ];

  const { users, pagination, handlePageChange, handleLimitChange } = useTablePagination();
</script>

<template>
  <section class="space-y-4">
    <div>
      <h2 class="text-text-primary text-xl font-semibold">
        {{ t(TABLE_PAGINATION.nameKey) }}
      </h2>

      <p class="text-text-secondary mt-1 text-sm">
        {{ t(TABLE_PAGINATION.descriptionKey) }}
      </p>
    </div>

    <Card
      :title="t(TABLE_PAGINATION.nameKey)"
      :description="t(TABLE_PAGINATION.descriptionKey)"
      :how-to-use="t('table.howToUse.description')"
      :code="TABLE_PAGINATION.code"
      :preview-label="t('table.preview')"
      :usage-label="t('table.howToUse.title')"
      :border="false"
    >
      <template #preview>
        <div class="border-border-base/50 w-full rounded-lg border p-6">
          <Table
            :labels="tableLabels"
            :columns="columns"
            :value="users"
            :pagination="pagination"
            :limit-options="[5, 10, 20]"
            @page-change="handlePageChange"
            @limit-change="handleLimitChange"
          />
        </div>
      </template>
    </Card>
  </section>
</template>
