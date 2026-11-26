---
paths:
  - "**/services/**/*.ts"
  - "**/composables/**/*.ts"
  - "**/api/**/*.ts"
  - "**/*.vue"
  - "src/lib/queryKeys.ts"
  - "src/modules/*/*.keys.ts"
---

# Data fetching (TanStack Query)

- All HTTP goes through the shared `api` instance from `@/lib/api/client` (auth header, device-id, 401/403/500 handling). Do not create another Axios instance.
- Build URLs only with `apiRoute('name', params)` from `@/lib/api/endpoints` (or `apiEndpoint` for `{ url, method }`). Add the route to `createRoutes({ ... })` in that file first: `'users.detail': { uri: 'users/{id}', method: 'GET' }`. Path params fill `{id}`, other params become the query string. No hardcoded `/api/...` strings.
- Type responses with the contract in `src/types/api.ts` (`ApiResponse<T>`, `OffsetPaginatedResponse<T>`, ...) and follow `.claude/rules/api-contract.md`. Never redeclare the envelope or add a mapping layer.
- Services are small `async` functions in `modules/<feature>/services/index.ts` that return typed payloads. `queryFn` and mapping belong in services or composables, not in components.
- Server state uses TanStack Vue Query: `useQuery`, `useMutation`, `useInfiniteQuery`.
- Query keys use `@lukemorales/query-key-factory`. Each module owns its keys in `src/modules/<module>/<module>.keys.ts` (`export const usersKeys = createQueryKeys('users', {...})`). `src/lib/queryKeys.ts` only merges them with `mergeQueryKeys` into `queryKeys`; register a new module there. Never inline arrays like `queryKey: ['users', id]`.
  - Static key: `list: null` -> `queryKeys.users.list.queryKey`.
  - Key with params: `details: (id: string) => [id]` -> `queryKeys.users.details(id).queryKey`. Params go in the array, objects are fine (`list: (filters) => [{ filters }]`).
  - Whole-module scope for invalidation: `queryKeys.users._def`.
  - Keep keys only; `queryFn` stays in services/composables (do not use the factory's `queryFn` option).
- After a mutation, invalidate through `useQueryClient()` using the registry, for example `invalidateQueries({ queryKey: queryKeys.users._def })` (everything in the module) or `queryKeys.users.list.queryKey` (one query and its sub-keys). Do not mirror server data in Pinia.
- Lists and tables:
  - `useDataTable` for offset pagination.
  - `useDataInfiniteScroll` for infinite lists.
  - Both take an `endpoint` and a `queryKey`. The backend (param names, response shape, HTTP client) is set once with `configureTable` in `main.ts`; do not pass a contract or fetcher per table unless that table really talks to another backend.
  - Pass `pagination` (not the response's `meta`) to `Table`. For static rows build it with `resolvePagination` from `@/lib/table`.
  - Do not write manual pagination or scroll logic.
- Errors are handled by the client interceptors and `@/utils/apiError`. Do not add a `try/catch` that toasts manually. Map field errors onto forms with `applyApiErrorToForm` (see the forms rule). Use `@/utils/toast` for success messages.
