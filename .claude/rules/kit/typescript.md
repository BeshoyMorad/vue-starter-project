---
paths:
  - "**/*.ts"
  - "**/*.vue"
---

# TypeScript and lint limits

`eslint.config.ts` enforces most of these; the rest is for review.

- No `any`: use `unknown` and narrow, or a real type. No `@ts-ignore` / `@ts-nocheck`; `@ts-expect-error` and `eslint-disable` need a one-line reason.
- Object shapes are `interface`, arrays `User[]`, type-only imports `import type { X }`. Avoid `!` assertions; unused arguments start with `_`.
- Every type earns its place: no alias that only renames, no hand-written copy of an existing type (`yup.InferType`, `ReturnType`, component props), no annotation the compiler infers. Exported functions keep explicit return types.
- Be precise: string unions or `as const` instead of `string`, discriminated unions instead of optional flags, `satisfies` for config objects, no `enum`, `ref<User | null>(null)` instead of bare `ref(null)`.
- Do not cast to silence the compiler; narrow with a type guard. A needed cast gets a one-line reason.
- `types/` folders hold only types. Files stay under 300 lines and functions under about 50.
- Import with the `@/` alias instead of `../`. SFC block order is `<script>`, `<template>`, `<style>`; `eslint --fix` orders attributes.
- No `console.log` in committed code.
