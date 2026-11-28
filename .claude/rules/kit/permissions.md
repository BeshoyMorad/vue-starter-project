---
paths:
  - "**/*.vue"
  - "**/*.ts"
---

# Kit permissions

- Permissions are `resource.action` strings (`users.list`), checked with `can(granted, required, mode?)` from `@/utils/permissions`: a plain function, no store or setup. `required` is one name or several; `mode` is `'any'` (default) or `'all'`. No permissions means no access.
- Turn the backend's shape into a `resource.action` list once, where the user is stored, and pass that list everywhere. Type it as a union of names so a misspelt name fails type-check.
- Hiding a control is not authorization: guard the route too, and the backend enforces it again.
