---
paths:
  - "**/*.vue"
---

# Kit components

- `<script setup lang="ts">` only. Typed `defineProps<Props>()` and `defineEmits<Emits>()`; `defineModel()` for two-way bindings.
- Primitives live in `src/components/ui/` (reka-ui with the kit's tokens): Button, Dialog, DropdownMenu, Popover, Combobox, Tooltip, Card, Table and others. Use them; do not hand-roll menus, dialogs or popovers.
- Overlays: `ConfirmDialog` for yes/no and destructive actions, `FormDialog` for a form in a dialog. Do not build another modal wrapper.
- `ConfirmSwitch` for a switch that must ask first (it changes only when the dialog is confirmed and the optional `confirmAction` succeeds); `ImageViewer` to show one or many pictures (zoom, rotate, download). Do not build these by hand.
- States: `EmptyPlaceholder`, `ErrorPlaceholder` (`full-page` for a whole error page) and `ui/skeleton` for loading. `StatusBadge` for statuses.
- Page frame: `PageWrapper` with `title` and `subtitle`; header buttons go in its `actions` slot.
- Toasts: `success`, `error`, `warn`, `info` or `notify` from `@/utils/toast`, shown by the `Toaster` from `@/components` (mount it once in `App.vue`). Do not call `vue-sonner` directly.
- Icons: the `Icon` component from `@/components` with the icon class in its `icon` prop.
- Interactive elements and key boundaries get `data-test-id` from `TEST_IDS` in `@/constants/testIds`. Add new keys there; no string literals.
