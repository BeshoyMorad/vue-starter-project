import type { EmojiSelection } from './emojiData';

const KEY = 'emoji-picker:recent';
const LIMIT = 24;

const isSelection = (value: unknown): value is EmojiSelection =>
  typeof value === 'object' &&
  value !== null &&
  'emoji' in value &&
  'label' in value &&
  'hexcode' in value &&
  typeof value.emoji === 'string' &&
  typeof value.label === 'string' &&
  typeof value.hexcode === 'string';

/** The emojis chosen most recently, newest first. Storage that is missing or broken reads as empty. */
export function readRecentEmojis(storageKey = KEY): EmojiSelection[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isSelection).slice(0, LIMIT) : [];
  } catch {
    return [];
  }
}

/** Puts an emoji first in the recent list (once) and returns the new list. */
export function rememberEmoji(selection: EmojiSelection, storageKey = KEY): EmojiSelection[] {
  const next = [
    selection,
    ...readRecentEmojis(storageKey).filter((e) => e.emoji !== selection.emoji),
  ].slice(0, LIMIT);
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    // Private mode or a full quota: the list lives for this visit only.
  }
  return next;
}
