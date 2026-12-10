---
name: verify
description: Run the narrowest checks that prove a change works (lint on changed files, typecheck, the relevant spec). Use before declaring a task done, or when asked to "verify", "check", or "make sure it passes".
allowed-tools: Bash(pnpm exec eslint:*), Bash(pnpm exec prettier:*), Bash(pnpm exec vue-tsc:*), Bash(pnpm exec vitest --run:*), Bash(pnpm type-check:*), Bash(pnpm test:unit --run:*), Bash(pnpm lint:*), Bash(git diff:*), Bash(git status:*), Bash(pnpm verify:*), Bash(pnpm audit:deps:*), Bash(pnpm scan:*)
---

# Verify a change

Run the narrowest check that covers the change. Never run the full test suite unless the user asks.

1. List changed files: `git status --short` and `git diff --name-only HEAD`.
2. Lint the changed `.vue`/`.ts` files: `pnpm exec eslint <files>`. Format check: `pnpm exec prettier --check <files>`.
3. Typecheck: the `type-check` script when `package.json` has one (`pnpm type-check`), else `pnpm exec vue-tsc --noEmit`.
4. Tests: run the spec next to each changed file, or the closest one, with `--run` (`pnpm test:unit --run <spec>` when that script exists, else `pnpm exec vitest --run <spec>`). Plain vitest starts watch mode and hangs. If a changed file has no spec and holds logic (composable, service, schema, util), say so.
5. Locale files changed? Confirm every language has the same keys.
6. Capture each exit code explicitly, for example `pnpm type-check > /tmp/tc.txt 2>&1; echo "exit $?"`. A pipe hides the status.

7. **Final gate, once the task is otherwise done:** if `package.json` has a `verify` script, run `pnpm verify` (format check, lint, types, build, dependency audit, trivy scan; add `--fix` to autofix formatting and lint first). It runs every step and prints a summary. Read each result; a skipped step (offline, trivy not installed) is not a pass.

Before you judge a failure, check whether the error is in a file you changed. If not, report it as pre-existing and do not fix it inside this task.

Report one line per command: the command, its exit code, and the failing output if any. Do not say a check passed unless you ran it and saw it pass.
