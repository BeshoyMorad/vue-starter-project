---
paths:
  - "**/schemas/**/*.ts"
  - "**/*.vue"
  - "src/components/form/**"
---

# Forms and validation in this app

The fields, rules and binding are in `kit/forms.md`. In this app:

- Schemas live in `modules/<feature>/schemas/<name>.schema.ts`. Export `schema` and the form type derived from it, following `login.schema.ts`:

  ```ts
  export const schema = yup.object({ ... });
  export type LoginForm = Partial<yup.InferType<typeof schema>>;
  ```

- Pass `label` with the translated field name (`t('...')`). `setupI18n()` already calls `setupYupLocale`, so yup messages come from the `yup` namespace. A new rule message goes in `defaultYupMessages` (`src/lib/yup/messages.ts`) and in `src/locales/{en,ar}/yup.json`; a spec keeps the English JSON equal to the defaults.
- Match the wiring of the nearby form in the same module. `useLoginMutation` maps server errors with `applyApiErrorToForm` because the mutation hook owns the form context; a form that owns its mutation call uses `useApiErrorState` (`kit/forms.md`).
