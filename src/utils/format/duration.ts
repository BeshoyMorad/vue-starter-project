import {
  getFormatDefaults,
  localizeNumerals,
  resolveLocale,
  toNumber,
  type FormatBaseOptions,
} from './shared';

const PARTS = [
  { unit: 'day', seconds: 86400 },
  { unit: 'hour', seconds: 3600 },
  { unit: 'minute', seconds: 60 },
  { unit: 'second', seconds: 1 },
] as const;

export interface FormatDurationOptions extends FormatBaseOptions {
  /** What the input number counts. Default `second`. */
  inputUnit?: 'millisecond' | 'second';
  /** `clock` writes 1:02:03. The others write units: "1 hr 2 min" (short), "1h 2m" (narrow), "1 hour, 2 minutes" (long). */
  style?: 'clock' | 'short' | 'long' | 'narrow';
  /** Keep only the largest N non-zero parts, e.g. 2 turns "1 hr 2 min 3 sec" into "1 hr 2 min". */
  maxParts?: number;
}

const pad = (value: number) => String(value).padStart(2, '0');

export function formatDuration(
  value: number | string | null | undefined,
  options: FormatDurationOptions = {}
): string {
  const defaults = getFormatDefaults();
  const amount = toNumber(value);
  if (amount === null || amount < 0) return options.fallback ?? defaults.fallback;

  const total = Math.floor(options.inputUnit === 'millisecond' ? amount / 1000 : amount);
  const style = options.style ?? 'short';

  if (style === 'clock') {
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    const clock =
      hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`;
    return localizeNumerals(clock, resolveLocale(options.locale));
  }

  let rest = total;
  const parts = PARTS.map(({ unit, seconds }) => {
    const count = Math.floor(rest / seconds);
    rest -= count * seconds;
    return { unit, count };
  }).filter(({ count }) => count > 0);

  if (parts.length === 0) parts.push({ unit: 'second', count: 0 });

  const locale = resolveLocale(options.locale);
  const pieces = parts
    .slice(0, options.maxParts)
    .map(({ unit, count }) =>
      new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: style }).format(count)
    );

  return new Intl.ListFormat(locale, {
    type: 'unit',
    style: style === 'long' ? 'long' : 'narrow',
  }).format(pieces);
}
