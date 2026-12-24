<script setup lang="ts">
  import { h } from 'vue';
  import { Button, Table, columns } from '@/components';
  import Card from '@/components/card/ExampleCard.vue';
  import { useTableLabels } from '@/composables/useTableLabels';
  import {
    COLUMN_HELPERS_CODE,
    COLUMN_HELPERS_IMPORT,
    COLUMN_HELPERS_OPTIONS,
    CUSTOMERS,
    type Customer,
  } from '../constants/columnHelpers';

  const tableLabels = useTableLabels();

  const customerColumns = [
    columns.id<Customer>('ID'),
    columns.avatar<Customer>('name', 'Customer', { logo: (row) => row.logo }),
    columns.email<Customer>('email', 'Email'),
    columns.phone<Customer>('phone', 'Phone'),
    columns.link<Customer>('site', 'Website'),
    columns.truncated<Customer>('about', 'About', { maxWidth: 'max-w-40' }),
    columns.currency<Customer>('total', 'Total', { format: { currency: 'EUR' } }),
    columns.percentage<Customer>('share', 'Share'),
    columns.boolean<Customer>('active', 'Active'),
    columns.badge<Customer>('status', 'Status', {
      variants: { ACTIVE: 'success', HELD_BY_ADMIN: 'warning' },
    }),
    columns.list<Customer>('tags', 'Tags'),
    columns.date<Customer>('createdAt', 'Created', { mode: 'date' }),
    columns.text<Customer>({ id: 'domain', value: (row) => new URL(row.site).host }, 'Domain'),
    columns.actions<Customer>(() =>
      h(Button, { size: 'sm', kind: 'ghost', testId: 'edit-customer' }, () => 'Edit')
    ),
  ];
</script>

<template>
  <div class="space-y-6">
    <Card
      title="Column helpers"
      description="One object with a builder for each kind of cell tables usually show, like rules does for forms. Every builder returns a normal TanStack column."
      :code="COLUMN_HELPERS_IMPORT"
      header="Import"
      :show-preview="false"
    />
    <Card
      title="All the kinds"
      description="id, text, truncated, copy, avatar, image, number, currency, percentage, fileSize, date, boolean, badge, phone, email, link, list, custom and actions."
      how-to-use="Put the columns in the Table's columns prop. Empty values show the fallback of setFormatDefaults."
      :border="false"
      :code-arr="[
        { code: COLUMN_HELPERS_CODE, header: 'Columns' },
        { code: COLUMN_HELPERS_OPTIONS, header: 'Options' },
      ]"
    >
      <template #preview>
        <div class="border-border-base/50 w-full overflow-x-auto rounded-lg border p-6">
          <Table :labels="tableLabels" :columns="customerColumns" :value="CUSTOMERS" />
        </div>
      </template>
    </Card>
  </div>
</template>
