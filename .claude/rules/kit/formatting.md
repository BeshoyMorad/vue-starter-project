---
paths:
  - "**/*.vue"
  - "**/*.ts"
---

# Kit formatting

- Format every number, amount, date, duration, size, list, phone and status with `@/utils/format` (`formatNumber`, `formatCurrency`, `formatPercentage`, `formatDate`, `formatRelativeTime`, `formatDuration`, `formatFileSize`, `formatList`, `formatPhone`, `formatStatus`, `truncate`...; the full list is in `src/utils/format/index.ts`). Never `toFixed`, `toLocaleString` or manual dayjs in a component.
- They return a fallback (`—` by default) for empty or invalid input instead of throwing, and accept numbers sent as strings.
- The default locale, currency and fallback come from `setFormatDefaults({ locale, currency, fallback })`; pass a getter (`locale: () => i18n.global.locale.value`) to follow a language switch. One call can override with `{ locale }`.
