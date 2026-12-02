// ==============================================================================
// Shared defaults and input helpers for the formatters
// ==============================================================================

export interface FormatDefaults {
  /** BCP 47 locale used when a call does not pass one. */
  locale: string;
  /** Text returned for empty or invalid input. */
  fallback: string;
  /** ISO 4217 code used by `formatCurrency` when a call does not pass one. */
  currency: string;
}

/** A default can be a value or a function read on every call (`() => i18n.global.locale.value`). */
export type FormatSettings = {
  [K in keyof FormatDefaults]: FormatDefaults[K] | (() => FormatDefaults[K]);
};

const INITIAL_SETTINGS: FormatSettings = { locale: 'en-US', fallback: '—', currency: 'USD' };

let settings: FormatSettings = { ...INITIAL_SETTINGS };

const read = <T>(setting: T | (() => T)): T =>
  typeof setting === 'function' ? (setting as () => T)() : setting;

/**
 * Changes the defaults. Pass a function to follow something that changes, such as the app
 * language: `setFormatDefaults({ locale: () => i18n.global.locale.value })`. Each call reads it
 * again, and a Vue template that formats a value re-renders when the language changes, because
 * the function reads a reactive value while the template renders. No other setup is needed.
 */
export function setFormatDefaults(next: Partial<FormatSettings>): void {
  settings = { ...settings, ...next };
}

/** The defaults right now, with any functions already called. */
export function getFormatDefaults(): Readonly<FormatDefaults> {
  return {
    locale: read(settings.locale),
    fallback: read(settings.fallback),
    currency: read(settings.currency),
  };
}

export function resetFormatDefaults(): void {
  settings = { ...INITIAL_SETTINGS };
}

/** Options every formatter accepts. */
export interface FormatBaseOptions {
  locale?: string;
  /** Returned for null, undefined, blank or invalid input. */
  fallback?: string;
}

/** A finite number from a number or a numeric string (API decimals often arrive as strings). */
export function toNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

// ==============================================================================
// Locale helpers
// ==============================================================================

/**
 * The locale to format with: the one passed, else the default. A malformed tag would make `Intl`
 * throw in the middle of a render, so it falls back to the default instead.
 */
export function resolveLocale(locale?: string): string {
  const fallback = getFormatDefaults().locale;
  if (!locale) return fallback;
  try {
    return Intl.getCanonicalLocales(locale)[0] ?? fallback;
  } catch {
    return fallback;
  }
}

/** True for `en`, `en-US`, `en-GB`: the locales the English presets and units are written for. */
export const isEnglish = (locale: string): boolean => locale.split('-')[0]?.toLowerCase() === 'en';

export interface DigitStyle {
  /** Digits `0` to `9` as the locale writes them. */
  digits: string[];
  /** The locale's decimal mark. */
  decimal: string;
}

const digitStyles = new Map<string, DigitStyle>();

/** How a locale writes digits and the decimal mark (`ar-EG`: ٠-٩ and ٫; `de`: 0-9 and `,`). */
export function digitStyle(locale: string, numberingSystem?: string): DigitStyle {
  const key = `${locale}|${numberingSystem ?? ''}`;
  const cached = digitStyles.get(key);
  if (cached) return cached;

  const format = new Intl.NumberFormat(locale, { useGrouping: false, numberingSystem });
  const style: DigitStyle = {
    digits: Array.from({ length: 10 }, (_, digit) => format.format(digit)),
    decimal: format.formatToParts(1.1).find((part) => part.type === 'decimal')?.value ?? '.',
  };
  digitStyles.set(key, style);
  return style;
}

/** Rewrites ASCII digits and `.` in a finished text into the locale's digits and decimal mark. */
export function localizeNumerals(text: string, locale: string, numberingSystem?: string): string {
  const { digits, decimal } = digitStyle(locale, numberingSystem);
  return text.replace(/[0-9.]/g, (char) =>
    char === '.' ? decimal : (digits[Number(char)] ?? char)
  );
}
