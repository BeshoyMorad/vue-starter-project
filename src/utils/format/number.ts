import {
  getFormatDefaults,
  isEnglish,
  resolveLocale,
  toNumber,
  type FormatBaseOptions,
} from './shared';

export interface FormatNumberOptions extends FormatBaseOptions {
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  /** Significant digits instead of fraction digits. */
  maximumSignificantDigits?: number;
  /** 1.2K style short form. */
  compact?: boolean;
  /** `long` writes "1.2 thousand". Only with `compact`. */
  compactDisplay?: Intl.NumberFormatOptions['compactDisplay'];
  signDisplay?: Intl.NumberFormatOptions['signDisplay'];
  useGrouping?: Intl.NumberFormatOptions['useGrouping'];
  /** Formats as a measurement, e.g. `kilometer-per-hour`. */
  unit?: string;
  unitDisplay?: Intl.NumberFormatOptions['unitDisplay'];
  /** Any other `Intl.NumberFormat` option. Wins over the named options. */
  intl?: Intl.NumberFormatOptions;
}

/** Locale-aware number: grouping, compact form, units, sign. */
export function formatNumber(
  value: number | string | null | undefined,
  options: FormatNumberOptions = {}
): string {
  const defaults = getFormatDefaults();
  const amount = toNumber(value);
  if (amount === null) return options.fallback ?? defaults.fallback;

  return new Intl.NumberFormat(resolveLocale(options.locale), {
    useGrouping: options.useGrouping ?? true,
    notation: options.compact ? 'compact' : undefined,
    compactDisplay: options.compactDisplay,
    signDisplay: options.signDisplay,
    ...(options.unit && { style: 'unit', unit: options.unit, unitDisplay: options.unitDisplay }),
    minimumFractionDigits: options.minimumFractionDigits,
    maximumFractionDigits: options.maximumFractionDigits,
    maximumSignificantDigits: options.maximumSignificantDigits,
    ...options.intl,
  }).format(amount);
}

/** 1,234,567 becomes 1.2M. */
export function formatCompactNumber(
  value: number | string | null | undefined,
  options: FormatNumberOptions = {}
): string {
  return formatNumber(value, { maximumFractionDigits: 1, ...options, compact: true });
}

export interface FormatPercentageOptions extends Omit<FormatNumberOptions, 'unit' | 'unitDisplay'> {
  /** The value is a ratio (0.5 is 50%) instead of a whole percentage (50 is 50%). */
  ratio?: boolean;
}

export function formatPercentage(
  value: number | string | null | undefined,
  options: FormatPercentageOptions = {}
): string {
  const amount = toNumber(value);
  const { ratio, ...rest } = options;
  return formatNumber(amount === null ? null : ratio ? amount : amount / 100, {
    maximumFractionDigits: 2,
    ...rest,
    intl: { style: 'percent', ...rest.intl },
  });
}

/**
 * A measurement: `formatUnit(5, 'kilometer')` is "5 km", `formatUnit(30, 'celsius')` "30°C".
 * Any unit `Intl` knows: length, mass, volume, speed, temperature, digital (`megabyte`), time...
 */
export function formatUnit(
  value: number | string | null | undefined,
  unit: string,
  options: Omit<FormatNumberOptions, 'unit'> = {}
): string {
  return formatNumber(value, { maximumFractionDigits: 2, ...options, unit });
}

const ENGLISH_ORDINALS: Record<Intl.LDMLPluralRule, string> = {
  one: 'st',
  two: 'nd',
  few: 'rd',
  other: 'th',
  zero: 'th',
  many: 'th',
};

/**
 * A rank: 1st, 2nd, 3rd, 11th, 22nd in English. Other languages have no general written ordinal
 * in `Intl`, so they get the plain number in their own digits; translate "the {n}th" in the
 * message instead when the word matters.
 */
export function formatOrdinal(
  value: number | string | null | undefined,
  options: FormatBaseOptions = {}
): string {
  const amount = toNumber(value);
  if (amount === null || !Number.isInteger(amount)) {
    return options.fallback ?? getFormatDefaults().fallback;
  }
  const locale = resolveLocale(options.locale);
  const number = formatNumber(amount, { locale, useGrouping: true });
  if (!isEnglish(locale)) return number;
  const rule = new Intl.PluralRules(locale, { type: 'ordinal' }).select(amount);
  return `${number}${ENGLISH_ORDINALS[rule]}`;
}
