---
paths:
  - "src/utils/permissions.ts"
  - "src/router/guards/**"
  - "**/*.vue"
---

# Permissions in this app

`can()` is in `kit/permissions.md`. In this app:

- The granted list is `auth.user?.permissions` from `src/stores/auth.ts`.
- Protect routes with a guard in `src/router/guards/` that calls `can`, attached through `beforeEnter` like `authGuard`.
