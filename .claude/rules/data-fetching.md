---
paths:
  - "**/services/**/*.ts"
  - "**/composables/**/*.ts"
  - "**/api/**/*.ts"
  - "**/*.vue"
  - "src/lib/queryKeys.ts"
  - "src/modules/*/*.keys.ts"
---

# Data fetching in this app (TanStack Query)

Routes, errors and the query client are in `kit/api.md`, tables in `kit/tables.md`. In this app:

- All HTTP goes through `api` from `@/lib/api/client` (auth header, device id, 401/403/500 handling). Do not create another Axios instance.
- Every URL is named in `src/lib/api/endpoints.ts` and built with `apiRoute('name', params)` (or `apiEndpoint` for `{ url, method }`). Add the route there first. No hardcoded `/api/...` strings.
- Type responses with `src/types/api.ts` (see `api-contract.md`).
- Services are small `async` functions in `modules/<feature>/services/index.ts` returning typed payloads. `queryFn` and mapping belong in services or composables, not components.
- Query keys use `@lukemorales/query-key-factory`. Each module owns `src/modules/<module>/<module>.keys.ts` (`createQueryKeys('users', {...})`); `src/lib/queryKeys.ts` merges them into `queryKeys`. Never inline `queryKey: ['users', id]`.
  - Static key: `list: null` -> `queryKeys.users.list.queryKey`.
  - With params: `details: (id: string) => [id]` -> `queryKeys.users.details(id).queryKey`.
  - Whole module for invalidation: `queryKeys.users._def`. Keys only; no factory `queryFn`.
- After a mutation, invalidate through `useQueryClient()` with the registry. Do not mirror server data in Pinia.
- The table backend is `configureTable({ fetcher })` in `main.ts`, with the fetcher in `src/lib/api/table.ts`.
