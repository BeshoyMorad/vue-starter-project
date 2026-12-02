import { isEnglish, resolveLocale, toNumber, type FormatBaseOptions } from './shared';

const DECIMAL_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];
const BINARY_UNITS = ['B', 'KiB', 'MiB', 'GiB', 'TiB'];
const INTL_UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte'];

/** Byte unit names as another locale writes them (`ar`: بايت, `de`: Byte). */
function localeUnits(locale: string): string[] {
  return INTL_UNITS.map(
    (unit) =>
      new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'short' })
        .formatToParts(1)
        .find((part) => part.type === 'unit')?.value ?? unit
  );
}

export interface FormatFileSizeOptions extends FormatBaseOptions {
  /** Digits after the point. Default 2. */
  decimals?: number;
  /** Base 1024 with KiB, MiB. Default base 1000 with KB, MB. */
  binary?: boolean;
  /**
   * Your own unit names, smallest first. Without it, English locales get B, KB, MB and other
   * locales get their own names (binary base keeps KiB, MiB, which have no translation).
   */
  units?: readonly string[];
  /** Between the number and the unit. Default a space. */
  separator?: string;
  /** Write 1.5 instead of 1.50. */
  trimZeros?: boolean;
  /** Write the number in the locale's digits and decimal mark. Default true; `false` gives plain 0-9 and `.`. */
  localized?: boolean;
}

export function formatFileSize(
  bytes: number | string | null | undefined,
  options: FormatFileSizeOptions = {}
): string {
  const { decimals = 2, binary = false, separator = ' ', trimZeros = false } = options;
  const locale = resolveLocale(options.locale);
  const units =
    options.units ??
    (binary ? BINARY_UNITS : isEnglish(locale) ? DECIMAL_UNITS : localeUnits(locale));
  const size = toNumber(bytes);

  if (size === null || size <= 0) return `0${separator}${units[0]}`;

  const base = binary ? 1024 : 1000;
  const exponent = Math.min(Math.floor(Math.log(size) / Math.log(base)), units.length - 1);
  const value = size / Math.pow(base, exponent);

  const text =
    options.localized === false
      ? trimZeros
        ? String(Number(value.toFixed(decimals)))
        : value.toFixed(decimals)
      : new Intl.NumberFormat(locale, {
          minimumFractionDigits: trimZeros ? 0 : decimals,
          maximumFractionDigits: decimals,
        }).format(value);

  return `${text}${separator}${units[exponent]}`;
}
