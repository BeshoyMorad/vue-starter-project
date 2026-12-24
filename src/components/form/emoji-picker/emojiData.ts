import { emojiLoaders } from './emojiLocales';

/** One entry of `emojibase-data/<locale>/compact.json`, the part the picker reads. */
export interface RawEmoji {
  hexcode: string;
  label: string;
  unicode: string;
  group?: number;
  order?: number;
  tags?: readonly string[];
  skins?: readonly { hexcode: string; label: string; unicode: string }[];
}

/** What a picker emits when an emoji is chosen. */
export interface EmojiSelection {
  emoji: string;
  label: string;
  hexcode: string;
}

export interface EmojiItem {
  emoji: string;
  label: string;
  hexcode: string;
  /** Lower-cased label and tags, searched as one string. */
  haystack: string;
  group: EmojiGroupKey;
  order: number;
  /** The same emoji for skin tones 1 (light) to 5 (dark). */
  skins: Partial<Record<SkinTone, EmojiSelection>>;
}

/** 0 is the default yellow; 1 to 5 are light to dark. */
export type SkinTone = 0 | 1 | 2 | 3 | 4 | 5;

export const emojiGroupKeys = [
  'smileys',
  'people',
  'animals',
  'food',
  'travel',
  'activities',
  'objects',
  'symbols',
  'flags',
] as const;

export type EmojiGroupKey = (typeof emojiGroupKeys)[number];

// `emojibase` group numbers; 2 is the skin tone swatches and is not shown.
const GROUP_BY_NUMBER: Record<number, EmojiGroupKey> = {
  0: 'smileys',
  1: 'people',
  3: 'animals',
  4: 'food',
  5: 'travel',
  6: 'activities',
  7: 'objects',
  8: 'symbols',
  9: 'flags',
};

const TONE_MODIFIERS = ['1F3FB', '1F3FC', '1F3FD', '1F3FE', '1F3FF'] as const;

/** The skin tone of a variant that has exactly one tone modifier, or `null` (mixed tones). */
function toneOf(hexcode: string): SkinTone | null {
  const modifiers = hexcode.split('-').filter((part) => TONE_MODIFIERS.some((m) => m === part));
  const [first] = modifiers;
  if (!first || modifiers.some((m) => m !== first)) return null;
  return (TONE_MODIFIERS.indexOf(first as (typeof TONE_MODIFIERS)[number]) + 1) as SkinTone;
}

/** Turns the raw list into what the picker uses: only shown groups, in the Unicode order. */
export function normalizeEmojis(raw: readonly RawEmoji[]): EmojiItem[] {
  const items: EmojiItem[] = [];
  for (const entry of raw) {
    const group = entry.group === undefined ? undefined : GROUP_BY_NUMBER[entry.group];
    if (!group) continue;

    const skins: EmojiItem['skins'] = {};
    for (const skin of entry.skins ?? []) {
      const tone = toneOf(skin.hexcode);
      if (tone && !skins[tone]) {
        skins[tone] = { emoji: skin.unicode, label: skin.label, hexcode: skin.hexcode };
      }
    }

    items.push({
      emoji: entry.unicode,
      label: entry.label,
      hexcode: entry.hexcode,
      haystack: [entry.label, ...(entry.tags ?? [])].join(' ').toLowerCase(),
      group,
      order: entry.order ?? 0,
      skins,
    });
  }
  return items.sort((a, b) => a.order - b.order);
}

/** The selection for an emoji in the chosen skin tone (the default when it has no such skin). */
export function selectionFor(item: EmojiItem, tone: SkinTone): EmojiSelection {
  return (
    (tone ? item.skins[tone] : undefined) ?? {
      emoji: item.emoji,
      label: item.label,
      hexcode: item.hexcode,
    }
  );
}

/** Emojis whose name or tags contain every word of the query. */
export function searchEmojis(items: readonly EmojiItem[], query: string, limit = 200): EmojiItem[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const found: EmojiItem[] = [];
  for (const item of items) {
    if (words.every((word) => item.haystack.includes(word))) {
      found.push(item);
      if (found.length >= limit) break;
    }
  }
  return found;
}

export function groupEmojis(items: readonly EmojiItem[]): Record<EmojiGroupKey, EmojiItem[]> {
  const groups = Object.fromEntries(
    emojiGroupKeys.map((key) => [key, [] as EmojiItem[]])
  ) as Record<EmojiGroupKey, EmojiItem[]>;
  for (const item of items) groups[item.group].push(item);
  return groups;
}

/** The loader key for a locale: `ar-EG` becomes `ar`, `zh-Hant` stays; unknown becomes `en`. */
export function resolveEmojiLocale(locale: string | undefined): string {
  const lower = (locale ?? 'en').toLowerCase();
  if (lower === 'zh-tw' || lower === 'zh-hk') return 'zh-hant';
  if (emojiLoaders[lower]) return lower;
  const base = lower.split('-')[0] ?? 'en';
  return emojiLoaders[base] ? base : 'en';
}

const cache = new Map<string, Promise<EmojiItem[]>>();

/** Loads (once per language) and normalizes the emoji list. */
export function loadEmojis(locale?: string): Promise<EmojiItem[]> {
  const key = resolveEmojiLocale(locale);
  let pending = cache.get(key);
  if (!pending) {
    const loader = emojiLoaders[key] ?? emojiLoaders.en;
    if (!loader) return Promise.reject(new Error('No emoji list is available'));
    pending = loader().then((module) => normalizeEmojis(module.default));
    // A failed load (offline) may be retried by the next picker that opens.
    pending.catch(() => cache.delete(key));
    cache.set(key, pending);
  }
  return pending;
}

/** The emoji (as chosen, with its skin tone) back to an item, to show its name. */
export function findBySelection(items: readonly EmojiItem[], emoji: string): EmojiSelection | null {
  for (const item of items) {
    if (item.emoji === emoji) return selectionFor(item, 0);
    for (const skin of Object.values(item.skins)) if (skin.emoji === emoji) return skin;
  }
  return null;
}
