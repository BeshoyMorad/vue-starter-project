# Vue 3 + TypeScript + Vite

This template should help get you started developing with Vue 3 and TypeScript in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

Learn more about the recommended Project Setup and IDE Support in the [Vue Docs TypeScript Guide](https://vuejs.org/guide/typescript/overview.html#project-setup).

## Scripts and checks

| Script | What it does |
| --- | --- |
| `pnpm dev` / `pnpm build` | Run, or type-check and build for production |
| `pnpm test:unit --run` | Vitest, one pass (plain `vitest` starts watch mode) |
| `pnpm lint` / `pnpm lint:fix` / `pnpm format` | ESLint, Prettier |
| `pnpm type-check` | Locale types, then `vue-tsc` |
| `pnpm verify` | Read-only gate: Prettier check, ESLint, type-check, build, `pnpm audit` (high and critical) and a trivy scan. One line per step, exit 1 if any failed. `--fix` formats and fixes lint first, `--fast` skips build, audit and scan, `--only lint,build` picks steps |
| `pnpm format:check` / `pnpm audit:deps` / `pnpm scan` | Prettier check, `pnpm audit --audit-level high`, trivy (HIGH and CRITICAL vulnerabilities and secrets) |
| `pnpm analyze` | Production build, then opens `stats.html`, a treemap of the bundle |

### Checks and git hooks

`pnpm install` turns on the git hooks (husky):

- **pre-commit:** lint-staged on the staged files, then `pnpm type-check` and a trivy secret scan.
- **pre-push:** `pnpm verify`, then the unit tests (`pnpm test:unit --run`).

`verify` skips a step it cannot run (offline, trivy not installed, no such script) and lists it as skipped; a skip is not a pass. The scan needs trivy: `brew install trivy`. Bypass the hooks only on purpose, for example `HUSKY=0 git push`.
