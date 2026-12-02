<script setup lang="ts">
  import Card from '@/components/card/ExampleCard.vue';
  import { PAGINATION_FACTS_CODE } from '@/modules/doc/components/table/constants/constants';
  import { Table } from '@/components';
  import { useTableLabels } from '@/composables/useTableLabels';

  const tableLabels = useTableLabels();
  const columns = [
    { accessorKey: 'fact', header: 'Fact' },
    { accessorKey: 'missing', header: 'When the backend does not send it' },
  ];

  const facts = [
    { fact: 'page', missing: 'The page the table asked for.' },
    { fact: 'limit', missing: 'The page size the table asked for.' },
    { fact: 'total', missing: 'Not shown. totalPages is used instead, if sent.' },
    { fact: 'totalPages', missing: 'total / limit. With neither: previous and next buttons.' },
    { fact: 'hasNext', missing: 'page < totalPages, or else a full page of rows.' },
    { fact: 'hasPrev', missing: 'page > 1.' },
    { fact: 'nextCursor / prevCursor', missing: 'Cursor tables: no next / previous page.' },
  ];
</script>

<template>
  <section class="space-y-6">
    <div class="space-y-2">
      <h2 class="text-text-primary text-xl font-semibold">What the backend can send</h2>

      <p class="text-text-secondary text-sm">
        Backends report different pagination facts. Map the ones yours sends in the contract; the
        table works out the rest. With a known number of pages it shows numbered pages, otherwise
        previous and next.
      </p>
    </div>

    <Card
      title="Pagination facts"
      description="Every fact is optional. useDataTable passes complete pagination to Table."
      header="Facts"
      :code-arr="[{ code: PAGINATION_FACTS_CODE }]"
    >
      <template #preview>
        <Table :labels="tableLabels" :columns="columns" :value="facts" />
      </template>
    </Card>
  </section>
</template>
