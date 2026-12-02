import { getFormatDefaults, resolveLocale, type FormatBaseOptions } from './shared';

export interface FormatListOptions extends FormatBaseOptions {
  /** `conjunction` (a, b, and c), `disjunction` (a, b, or c) or `unit`. */
  type?: Intl.ListFormatType;
  style?: Intl.ListFormatStyle;
  /** Show at most N items and add "+K" for the rest. */
  max?: number;
  /** Text for the hidden items. Default `+K`. */
  moreLabel?: (hidden: number) => string;
}

export function formatList(
  items: readonly (string | null | undefined)[] | null | undefined,
  options: FormatListOptions = {}
): string {
  const defaults = getFormatDefaults();
  const list = (items ?? []).map((item) => item?.trim() ?? '').filter(Boolean);
  if (list.length === 0) return options.fallback ?? defaults.fallback;

  const { type = 'conjunction', style = 'long', max, moreLabel = (n) => `+${n}` } = options;
  const shown = max !== undefined && list.length > max ? list.slice(0, max) : list;
  const hidden = list.length - shown.length;
  if (hidden > 0) shown.push(moreLabel(hidden));

  return new Intl.ListFormat(resolveLocale(options.locale), { type, style }).format(shown);
}
