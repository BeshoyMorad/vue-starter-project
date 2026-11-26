// Every formatter of the app. Import from `@/utils/format`; never format inline in a component
// (no `toFixed`, `toLocaleString` or manual dayjs). All of them:
// - follow the app language (`setupI18n` sets the default locale) unless a call passes `locale`,
// - return `fallback` (default `—`) for null, undefined, blank or invalid input instead of throwing,
// - accept numbers sent as strings by the API (`"12.50"`).
//
// Numbers     formatNumber 1,234.5 · formatCompactNumber 1.2M · formatPercentage 45% ·
//             formatUnit 5 km · formatOrdinal 2nd                          (./number)
// Money       formatCurrency $1,234.50, EGP 1,234.50                       (./currency)
// Decimals    formatSubscriptZeros 0.0₄12 for tiny prices · toPlainDecimalString 1e-7 -> 0.0000001
//                                                                          (./decimal)
// Dates       formatDate 15 Jan 2024 · formatTime 14:30 · formatDateRange 15-20 Jan ·
//             formatRelativeTime 3 hours ago                               (./date)
// Durations   formatDuration 1h 30m                                        (./duration)
// File sizes  formatFileSize 1.5 MB                                        (./fileSize)
// Lists       formatList "a, b and c"                                      (./list)
// Phones      formatPhone +1 415 555 2671                                  (./phone)
// Text        truncate 0x12...abcd · ellipsize "Long te…" · formatCase Title / Sentence ·
//             formatStatus HELD_BY_ADMIN -> Held By Admin · formatPascalCase · formatInitials AL ·
//             formatMask ••••1111                                          (./text)
// Defaults    setFormatDefaults({ locale, currency, fallback }) · getFormatDefaults (./shared)

export * from './shared';
export * from './currency';
export * from './number';
export * from './decimal';
export * from './date';
export * from './duration';
export * from './fileSize';
export * from './list';
export * from './phone';
export * from './text';
