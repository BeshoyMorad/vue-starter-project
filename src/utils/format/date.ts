import dayjs, { type Dayjs } from 'dayjs';
import { formatPattern } from './pattern';
import { getFormatDefaults, isEnglish, resolveLocale, type FormatBaseOptions } from './shared';

/** A date coming from the backend, which sends UTC without the trailing `Z`. */
export function convertToLocalDate(date: Date | string): Date {
  if (date instanceof Date) return date;
  return new Date(date.endsWith('Z') ? date : `${date}Z`);
}

export type FormatDateMode = 'date' | 'datetime' | 'month' | 'apiDate' | 'time';

/** English presets: the project's house style. */
const ENGLISH_PATTERNS: Record<Exclude<FormatDateMode, 'apiDate'>, string> = {
  date: 'DD MMM, YYYY',
  month: 'MMM, YYYY',
  datetime: 'DD MMM YYYY, hh:mm a',
  time: 'HH:mm A',
};

/** Other locales: the same fields, ordered and written the way the locale does it. */
const INTL_PRESETS: Record<Exclude<FormatDateMode, 'apiDate'>, Intl.DateTimeFormatOptions> = {
  date: { day: '2-digit', month: 'short', year: 'numeric' },
  month: { month: 'short', year: 'numeric' },
  datetime: {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  },
  time: { hour: '2-digit', minute: '2-digit' },
};

export type DateInput = string | number | Date | null | undefined;

interface DateReadOptions {
  /** The value is already local: do not apply the UTC conversion. */
  skipConvert?: boolean;
}

function toDayjs(value: DateInput, { skipConvert }: DateReadOptions): Dayjs | null {
  if (value == null || value === '') return null;
  const source = typeof value === 'string' && !skipConvert ? convertToLocalDate(value) : value;
  const parsed = dayjs(source);
  return parsed.isValid() ? parsed : null;
}

export interface FormatDateOptions extends FormatBaseOptions, DateReadOptions {
  /**
   * A preset. English locales get the house style (`05 Mar, 2024`); other locales get the same
   * fields in their own order and words. `apiDate` is always `2024-03-05` with 0-9 digits.
   * Ignored when `pattern` or `intl` is given.
   */
  mode?: FormatDateMode;
  /**
   * A dayjs-style pattern (`dddd, D MMMM`). Month names, weekday names, AM/PM and digits come
   * from the locale. Write fixed text in brackets: `[at] HH:mm`.
   */
  pattern?: string;
  /** Digit system for presets and patterns, e.g. `latn` to keep 0-9 in an Arabic locale. */
  numberingSystem?: string;
  /** `Intl.DateTimeFormat` options, e.g. `{ dateStyle: 'full', timeZone: 'Asia/Dubai' }`. Wins over `pattern`. */
  intl?: Intl.DateTimeFormatOptions;
}

export function formatDate(value: DateInput, options: FormatDateOptions = {}): string {
  const date = toDayjs(value, options);
  if (!date) return options.fallback ?? getFormatDefaults().fallback;

  const locale = resolveLocale(options.locale);
  const { numberingSystem, mode = 'date' } = options;

  if (options.intl) {
    return new Intl.DateTimeFormat(locale, { numberingSystem, ...options.intl }).format(
      date.toDate()
    );
  }
  if (options.pattern) return formatPattern(date, options.pattern, { locale, numberingSystem });
  if (mode === 'apiDate') {
    return formatPattern(date, 'YYYY-MM-DD', { locale: 'en-US', numberingSystem: 'latn' });
  }
  if (isEnglish(locale)) {
    return formatPattern(date, ENGLISH_PATTERNS[mode], { locale, numberingSystem });
  }
  return new Intl.DateTimeFormat(locale, { numberingSystem, ...INTL_PRESETS[mode] }).format(
    date.toDate()
  );
}

export interface FormatTimeOptions extends FormatBaseOptions, DateReadOptions {
  hour?: 'numeric' | '2-digit';
  minute?: 'numeric' | '2-digit';
  second?: 'numeric' | '2-digit';
  hour12?: boolean;
  timeZone?: string;
  /** Any other `Intl.DateTimeFormat` option. Wins over the named options. */
  intl?: Intl.DateTimeFormatOptions;
}

export function formatTime(value: DateInput, options: FormatTimeOptions = {}): string {
  const defaults = getFormatDefaults();
  const date = toDayjs(value, options);
  if (!date) return options.fallback ?? defaults.fallback;

  const { hour = '2-digit', minute = '2-digit', second, hour12 = true, timeZone } = options;
  return date.toDate().toLocaleTimeString(resolveLocale(options.locale), {
    hour,
    minute,
    ...(second !== undefined && { second }),
    hour12,
    ...(timeZone && { timeZone }),
    ...options.intl,
  });
}

export interface FormatDateRangeOptions extends FormatBaseOptions, DateReadOptions {
  intl?: Intl.DateTimeFormatOptions;
}

/** `Mar 5 – 9, 2024`: one compact range instead of two dates. */
export function formatDateRange(
  start: DateInput,
  end: DateInput,
  options: FormatDateRangeOptions = {}
): string {
  const defaults = getFormatDefaults();
  const from = toDayjs(start, options);
  const to = toDayjs(end, options);
  if (!from || !to) return options.fallback ?? defaults.fallback;

  return new Intl.DateTimeFormat(resolveLocale(options.locale), {
    dateStyle: 'medium',
    ...options.intl,
  }).formatRange(from.toDate(), to.toDate());
}

// ==============================================================================
// Relative time
// ==============================================================================

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
];

export interface FormatRelativeTimeOptions extends FormatBaseOptions, DateReadOptions {
  /** The moment to compare with. Defaults to now. */
  now?: DateInput;
  /** `auto` writes "yesterday", `always` writes "1 day ago". */
  numeric?: Intl.RelativeTimeFormatOptions['numeric'];
  style?: Intl.RelativeTimeFormatOptions['style'];
  /** Pin one unit instead of picking the largest that fits. */
  unit?: Intl.RelativeTimeFormatUnit;
}

/** "3 hours ago", "in 2 days". */
export function formatRelativeTime(
  value: DateInput,
  options: FormatRelativeTimeOptions = {}
): string {
  const defaults = getFormatDefaults();
  const date = toDayjs(value, options);
  const now = options.now == null ? dayjs() : toDayjs(options.now, options);
  if (!date || !now) return options.fallback ?? defaults.fallback;

  const seconds = date.diff(now, 'second');
  const formatter = new Intl.RelativeTimeFormat(resolveLocale(options.locale), {
    numeric: options.numeric ?? 'auto',
    style: options.style,
  });

  if (options.unit) {
    const unitSeconds = RELATIVE_UNITS.find(([name]) => name === options.unit)?.[1] ?? 1;
    return formatter.format(Math.trunc(seconds / unitSeconds), options.unit);
  }

  const [unit, size] = RELATIVE_UNITS.find(([, unitSize]) => Math.abs(seconds) >= unitSize) ?? [
    'second',
    1,
  ];
  return formatter.format(Math.trunc(seconds / size), unit);
}
