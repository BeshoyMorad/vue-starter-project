import { getFormatDefaults, resolveLocale, toNumber, type FormatBaseOptions } from './shared';

export interface FormatCurrencyOptions extends FormatBaseOptions {
  /** ISO 4217 code. */
  currency?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  /** `symbol` ($), `narrowSymbol`, `code` (USD) or `name` (US dollars). */
  display?: Intl.NumberFormatOptions['currencyDisplay'];
  /** 1.2K style short form. */
  compact?: boolean;
  signDisplay?: Intl.NumberFormatOptions['signDisplay'];
  /** `accounting` writes negatives as ($5.00). */
  sign?: Intl.NumberFormatOptions['currencySign'];
  /** Any other `Intl.NumberFormat` option. Wins over the named options. */
  intl?: Intl.NumberFormatOptions;
}

export function formatCurrency(
  value: number | string | null | undefined,
  options: FormatCurrencyOptions = {}
): string {
  const defaults = getFormatDefaults();
  const amount = toNumber(value);
  if (amount === null) return options.fallback ?? defaults.fallback;

  return new Intl.NumberFormat(resolveLocale(options.locale), {
    style: 'currency',
    currency: options.currency ?? defaults.currency,
    currencyDisplay: options.display,
    currencySign: options.sign,
    signDisplay: options.signDisplay,
    notation: options.compact ? 'compact' : undefined,
    minimumFractionDigits: options.minimumFractionDigits,
    maximumFractionDigits: options.maximumFractionDigits,
    ...options.intl,
  }).format(amount);
}
