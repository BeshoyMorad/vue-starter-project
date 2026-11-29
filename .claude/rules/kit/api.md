---
paths:
  - "**/*.ts"
  - "**/*.vue"
---

# Kit API helpers

- Name every backend URL once with `createRoutes` from `@/utils/routeBuilder`: `{ 'users.detail': { uri: 'users/{id}', method: 'GET' } }`. Call `route('users.detail', { id })` (or `endpoint(...)` for `{ url, method }`). `{id}` is required, `{id?}` optional, other params become the query string. No hand-built URLs.
- Read errors only through `@/utils/apiError`: `getApiErrorMessage(error)` for text, `getApiFieldErrors(error)` or `applyApiErrorToForm` for fields. Never read `error.response.data` directly. A different error body is taught once with `setApiErrorReader`.
- `createQueryClient()` from `@/lib/queryClient` does not retry 4xx (except 408 and 429) and gives mutations one error handler; a mutation's own `onError` replaces it. Do not wrap mutations in `try/catch` that toasts.
