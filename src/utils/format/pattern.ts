import type { Dayjs } from 'dayjs';

// A dayjs-style pattern written in the locale's own month names, weekday names, AM/PM and digits.
// Tokens: YYYY YY MMMM MMM MM M DD D dddd ddd HH H hh h mm m ss s A a, and [text] to keep text as is.

const TOKEN = /\[([^\]]*)]|YYYY|YY|MMMM|MMM|MM|M|DD|D|dddd|ddd|HH|H|hh|h|mm|m|ss|s|A|a/g;

export interface PatternOptions {
  locale: string;
  /** Digit system, e.g. `latn` to keep 0-9 in an Arabic locale. */
  numberingSystem?: string;
}

const part = (parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes) =>
  parts.find((p) => p.type === type)?.value ?? '';

/** The pattern has a day or weekday token, so a month name must be its form-with-day (Russian "марта"). */
const hasDayToken = (pattern: string) => /D|d{3}/.test(pattern.replace(/\[[^\]]*]/g, ''));

/** Reads of the locale: numbers, month and weekday names, AM/PM. */
function localeNames(date: Dayjs, { locale, numberingSystem }: PatternOptions, withDay: boolean) {
  const gregorian = { calendar: 'gregory', numberingSystem } as const;

  return {
    number: (value: number, width = 1) =>
      new Intl.NumberFormat(locale, {
        useGrouping: false,
        minimumIntegerDigits: width,
        numberingSystem,
      }).format(value),

    month: (style: 'long' | 'short') =>
      part(
        new Intl.DateTimeFormat(locale, {
          ...gregorian,
          ...(withDay && { day: 'numeric' }),
          month: style,
        }).formatToParts(new Date(2024, date.month(), 15)),
        'month'
      ),

    weekday: (style: 'long' | 'short') =>
      new Intl.DateTimeFormat(locale, { ...gregorian, weekday: style }).format(
        new Date(2024, 0, 7 + date.day())
      ),

    dayPeriod: () =>
      part(
        new Intl.DateTimeFormat(locale, {
          ...gregorian,
          hour: 'numeric',
          hour12: true,
        }).formatToParts(new Date(2024, 0, 1, date.hour())),
        'dayPeriod'
      ),
  };
}

export function formatPattern(date: Dayjs, pattern: string, options: PatternOptions): string {
  const { number, month, weekday, dayPeriod } = localeNames(date, options, hasDayToken(pattern));
  const hour12 = date.hour() % 12 || 12;

  const values: Record<string, () => string> = {
    YYYY: () => number(date.year()),
    YY: () => number(date.year() % 100, 2),
    MMMM: () => month('long'),
    MMM: () => month('short'),
    MM: () => number(date.month() + 1, 2),
    M: () => number(date.month() + 1),
    DD: () => number(date.date(), 2),
    D: () => number(date.date()),
    dddd: () => weekday('long'),
    ddd: () => weekday('short'),
    HH: () => number(date.hour(), 2),
    H: () => number(date.hour()),
    hh: () => number(hour12, 2),
    h: () => number(hour12),
    mm: () => number(date.minute(), 2),
    m: () => number(date.minute()),
    ss: () => number(date.second(), 2),
    s: () => number(date.second()),
    A: () => dayPeriod().toUpperCase(),
    a: () => dayPeriod().toLowerCase(),
  };

  return pattern.replace(TOKEN, (token, literal?: string) =>
    literal !== undefined ? literal : (values[token]?.() ?? token)
  );
}
