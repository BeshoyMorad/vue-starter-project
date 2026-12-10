# Kit overview

This project uses pieces of the Masarat kit (`@masarat-tech/kit`). They were copied into `src/` and are now project code: read them, use them, change them when needed.

- **Reuse before you write.** Before creating a component, composable or util, look in `src/components/ui`, `src/components/form`, `src/components/data-table`, `src/composables`, `src/utils` and `src/lib`. If one exists, use it. If a new primitive seems needed, say so and ask first.
- Where code goes: `lib/` wires the app to a library or a backend and is usually set up once at startup (`lib/api`, `lib/queryClient`, `lib/table`, `lib/upload`, `lib/yup`); `utils/` holds plain functions you call anywhere (`utils/format`, `utils/apiError`, `utils/labels`, `utils/routeBuilder`...); `constants/` holds fixed data (`constants/testIds`).
- Shared components are exported from `@/components` (form fields from `@/components/form`). Import from there, not from deep paths.
- Components take their UI text through props (`label`, `labels`, `title`...) with English defaults. Pass translated text when the app is translated; the kit does not depend on an i18n library.
- No setup is needed for toasts, formatters or yup messages. Plug-in points exist where the backend differs: `configureTable` (`@/lib/table`), `configureUpload` (`@/lib/upload`), `setApiErrorReader` (`@/utils/apiError`). Set each once at startup.
- `npx @masarat-tech/kit list` shows every piece, `kit add <item>` installs one, `kit update` brings installed pieces to a newer kit (files you edited are kept).
- Before you report a task finished, run `pnpm verify` if the project has that script (format check, lint, types, build, dependency audit, trivy scan). Report each step's result; a skipped step is not a pass. `kit init` adds the script, and `--hooks` adds the git hooks that run it.
