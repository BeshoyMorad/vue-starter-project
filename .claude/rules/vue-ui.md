---
paths:
  - "**/*.vue"
---

# Vue UI in this app

Components, layout, toasts and test ids are in `kit/components.md`; styling in `kit/styling.md`. In this app:

- Shared components go in `src/components/` only when more than one module uses them, exported from `src/components/index.ts`. Feature components stay in `modules/<feature>/components/`.
- Components use reka-ui and Tailwind. Do not add PrimeVue.
- The app shell uses `components/ui/sidebar`; pages render inside it through the router layouts.
- This is a Vite SPA, not SSR. Persist auth values through `useLocalStorage` in `stores/auth.ts`; do not read `localStorage` directly in components.
