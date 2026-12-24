---
paths:
  - "**/*.vue"
  - "**/composables/**/*.ts"
  - "**/api/**/*.ts"
---

# Kit tables and lists

- They run on TanStack Query: the app installs `VueQueryPlugin` once with `createQueryClient()` from `@/lib/queryClient`.
- Paginated tables: `useDataTable` with `Table` from `@/components`. Infinite lists: `useDataInfiniteScroll` with `InfiniteScrollTable`. Both take an `endpoint` and a `queryKey`. Do not write pagination or scroll logic by hand.
- The backend is described once with `configureTable({ fetcher, contract })` from `@/lib/table` at startup: the fetcher makes the request, the contract (`createContract({ request, response })`) maps param names and where the response keeps rows and pagination. Map only the pagination facts your backend sends; the rest is worked out. Do not pass a contract per table unless that table talks to another backend.
- Pass `pagination` from the composable to `Table`. For static rows build it with `resolvePagination` from `@/lib/table`. `Table` never reads a response.
- Pass `urlState: true` (or `{ prefix, maxLimit, adapter }`) to keep page, limit, search, sort and filters in the URL so a link can be shared; the URL wins over `initial*`. A filter that picks a record from a paginated endpoint saves it with `setSelection(key, option)` and fills the select with `selectionOf(key)` as `initial-options`. Do not write your own `URLSearchParams` sync.
- Columns are `ColumnDef<TRow, unknown>[]` from `@tanstack/vue-table`. Build the common ones with `columns` from `@/components` (`columns.id`, `text`, `truncated`, `copy`, `avatar`, `image`, `number`, `currency`, `percentage`, `fileSize`, `date`, `boolean`, `badge`, `phone`, `email`, `link`, `list`, `custom`, `actions`), each `(source, header, options?)`, instead of writing cell renderers or formatting values by hand. A header is text or a function (`() => t('key')`).
- Do not add an adapter that reshapes responses (`mapMeta`, `normalizePagination`); the contract is the one place for that.
