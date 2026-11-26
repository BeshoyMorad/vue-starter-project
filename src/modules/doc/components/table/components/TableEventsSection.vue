<script setup lang="ts">
  import { Table } from '@/components';

  import { useI18n } from 'vue-i18n';
  import { TABLE_EVENTS } from '../constants/constants';

  import { useTableLabels } from '@/composables/useTableLabels';

  const tableLabels = useTableLabels();
  const { t } = useI18n();

  const eventsColumns = [
    {
      accessorKey: 'name',
      header: 'Name',
    },
    {
      accessorKey: 'payload',
      header: 'Payload',
    },
    {
      accessorKey: 'description',
      header: 'Description',
    },
  ];

  const eventsValue = TABLE_EVENTS.map((event) => ({
    name: `@${event.name}`,
    payload: event.payload,
    description: t(event.descriptionKey),
  }));
</script>

<template>
  <section class="space-y-4">
    <div>
      <h2 class="text-text-primary text-xl font-semibold">
        {{ t('table.events.title') }}
      </h2>

      <p class="text-text-secondary mt-1 text-sm">
        {{ t('table.events.description') }}
      </p>
    </div>

    <div>
      <div class="overflow-x-auto">
        <Table :labels="tableLabels" :columns="eventsColumns" :value="eventsValue" />
      </div>
    </div>
  </section>
</template>
