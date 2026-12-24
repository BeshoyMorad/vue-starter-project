export const URL_STATE_BASIC_CODE = `// Page, limit, search, sort and filters live in the address bar.
// A shared link opens the same page of the same results.
const { data, pagination } = useDataTable<User>({
  endpoint: apiRoute('users.list'),
  queryKey: queryKeys.users.list,
  urlState: true,
});`;

export const URL_STATE_OPTIONS_CODE = `useDataTable<User>({
  endpoint: apiRoute('users.list'),
  queryKey: queryKeys.users.list,
  urlState: {
    // Two tables on one page: each reads and writes its own params.
    prefix: 'users',
    // Largest limit a link may ask for (anything above is cut to it).
    maxLimit: 100,
    // Another router? Pass an adapter: { read(): string; write(search: string): void; subscribe?(cb) }.
    // adapter: myRouterAdapter,
  },
});`;

export const URL_STATE_SELECTION_CODE = `<script setup lang="ts">
// A filter that picks a record from a paginated endpoint keeps only its id in filters.
// The chosen object ({ id, name, logo }) is saved next to it, so a shared link can fill the
// select even when that record is not on the first page.
const { filters, setFilters, selectionOf, setSelection } = useDataTable<Invoice>({
  endpoint: apiRoute('invoices.list'),
  queryKey: queryKeys.invoices.list,
  urlState: true,
});
</script>

<template>
  <Field.InfiniteScrollSelect
    :model-value="filters.companyId"
    :initial-options="selectionOf('companyId')"
    :endpoint="apiRoute('companies.list')"
    @update:model-value="(id) => setFilters({ ...filters, companyId: id })"
    @selected="(option) => setSelection('companyId', option)"
  />
</template>`;

export const URL_STATE_FORMAT_CODE = `// What the link looks like:
// /invoices?page=3&limit=20&search=acme&sortKey=date&order=DESC&f=<lz-string>&s=<lz-string>
//   f  the filters, as JSON compressed with lz-string (URL-safe)
//   s  the selected records of the filters, same way
// Reading is defensive: a bad or oversized param is ignored, never thrown, and page, limit and
// order are checked before they reach the request.`;
