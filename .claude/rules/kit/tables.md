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
- Columns are `ColumnDef<TRow, unknown>[]` from `@tanstack/vue-table`.
- Do not add an adapter that reshapes responses (`mapMeta`, `normalizePagination`); the contract is the one place for that.
