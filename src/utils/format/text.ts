import type { FormatBaseOptions } from './shared';

export interface TruncateOptions {
  /** Between the start and the end. Default `...`. */
  separator?: string;
}

/** Keeps the start and the end of an id or address: `0x12...abcd`. */
export function truncate(
  text: string | null | undefined,
  startLength: number = 4,
  endLength: number = 4,
  options: TruncateOptions = {}
): string {
  if (!text) return '';
  if (text.length <= startLength + endLength) return text;

  const { separator = '...' } = options;
  const end = endLength > 0 ? text.slice(-endLength) : '';
  return `${text.slice(0, startLength)}${separator}${end}`;
}

export interface EllipsizeOptions {
  /** Default `…`. */
  ellipsis?: string;
  /** Cut at the last space instead of in the middle of a word. */
  wordBoundary?: boolean;
}

/** Keeps the start of a long text and ends it with an ellipsis. */
export function ellipsize(
  text: string | null | undefined,
  maxLength: number,
  options: EllipsizeOptions = {}
): string {
  if (!text) return '';
  if (text.length <= maxLength) return text;

  const { ellipsis = '…', wordBoundary = false } = options;
  let cut = text.slice(0, Math.max(0, maxLength - ellipsis.length));
  if (wordBoundary && cut.includes(' ')) cut = cut.slice(0, cut.lastIndexOf(' '));
  return `${cut.trimEnd()}${ellipsis}`;
}

const titleCase = (words: string) =>
  words
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

/** `detailedView` becomes `Detailed View`. */
export function formatPascalCase(text: string | null | undefined, options: FormatBaseOptions = {}) {
  if (!text) return options.fallback ?? '';
  return titleCase(text.replace(/([a-z])([A-Z])/g, '$1 $2'));
}

/** `HELD_BY_ADMIN`, `heldByAdmin` or `held-by-admin` becomes `Held By Admin`. */
export function formatStatus(text: string | null | undefined, options: FormatBaseOptions = {}) {
  if (!text) return options.fallback ?? '';
  const spaced = text.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ');
  return titleCase(spaced.toLowerCase());
}

export type TextCase = 'title' | 'sentence' | 'upper' | 'lower';

/**
 * Changes the case of a text: `title` (Each Word), `sentence` (First word only), `upper`, `lower`.
 * Uses the locale's rules (Turkish dotted i). Scripts without case, like Arabic, are unchanged.
 */
export function formatCase(
  text: string | null | undefined,
  textCase: TextCase,
  options: FormatBaseOptions = {}
): string {
  if (!text) return options.fallback ?? '';
  const locale = options.locale;
  const lower = text.toLocaleLowerCase(locale);
  const capitalize = (word: string) => word.charAt(0).toLocaleUpperCase(locale) + word.slice(1);

  if (textCase === 'upper') return text.toLocaleUpperCase(locale);
  if (textCase === 'lower') return lower;
  if (textCase === 'sentence') return capitalize(lower);
  return lower.split(' ').map(capitalize).join(' ');
}

export interface InitialsOptions extends FormatBaseOptions {
  /** How many letters at most. Default 2. */
  max?: number;
}

/** The first letter of the first and last names, for avatars: "Ann Marie Lee" becomes "AL". */
export function formatInitials(
  name: string | null | undefined,
  options: InitialsOptions = {}
): string {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return options.fallback ?? '';
  const { max = 2 } = options;
  const picked = words.length > max ? [...words.slice(0, max - 1), words.at(-1) ?? ''] : words;
  return picked
    .map((word) => Array.from(word)[0] ?? '')
    .join('')
    .toLocaleUpperCase(options.locale);
}

export interface MaskOptions {
  /** Characters left visible. Default 4. */
  visible?: number;
  /** Which end stays visible. Default `end` (card numbers, phones). */
  keep?: 'start' | 'end';
  /** Default `•`. */
  char?: string;
}

/** Hides most of a sensitive value: `4111111111111111` becomes `••••••••••••1111`. */
export function formatMask(text: string | null | undefined, options: MaskOptions = {}): string {
  if (!text) return '';
  const { visible = 4, keep = 'end', char = '•' } = options;
  if (text.length <= visible) return text;
  const hidden = char.repeat(text.length - visible);
  return keep === 'end' ? hidden + text.slice(-visible) : text.slice(0, visible) + hidden;
}
