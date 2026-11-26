---
paths:
  - "src/utils/permissions.ts"
  - "src/router/guards/**"
  - "**/*.vue"
---

# Permissions

- Permissions are `resource.action` strings, for example `users.list`.
- Check them with `can(granted, required, mode?)` from `@/utils/permissions`. It is a plain function: no store, no composable, no setup. `granted` is the user's list (`auth.user?.permissions`), `required` one name or several, `mode` is `'any'` (default) or `'all'`. No permissions means no access.
- Backends send permissions in different shapes. Turn yours into a `resource.action` list once, where the user is stored, and pass that list everywhere. Do not re-parse permission strings in components.
- Type the list as a union of names (`type Permission = 'users.list' | ...`) so a misspelt name fails type-check.
- Templates hide or disable controls with `v-if="can(permissions, '...')"`. Keep the UI safe when `can` is false.
- Protect routes too, not only buttons. Add a guard in `src/router/guards/` that calls `can` and attach it through `beforeEnter`, the same way `authGuard` is wired. The backend enforces it again.
- A project without permissions does not import `can`.
