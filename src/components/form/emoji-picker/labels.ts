import type { EmojiGroupKey } from './emojiData';

export interface EmojiPickerLabels extends Record<EmojiGroupKey, string> {
  /** Shown on the trigger while nothing is chosen. */
  placeholder: string;
  /** The label of the search box. */
  search: string;
  searchPlaceholder: string;
  noResults: string;
  loading: string;
  loadError: string;
  /** The "recently used" tab and section. */
  recent: string;
  /** Removes the chosen emoji. */
  clear: string;
  /** The label of the skin tone buttons. */
  skinTone: string;
  /** The label of the trigger; `{emoji}` is the chosen one. */
  chosen: string;
  /** The categories, as the label of the tab list. */
  categories: string;
  tone0: string;
  tone1: string;
  tone2: string;
  tone3: string;
  tone4: string;
  tone5: string;
}

export const defaultEmojiPickerLabels: EmojiPickerLabels = {
  placeholder: 'Pick an emoji',
  search: 'Search emojis',
  searchPlaceholder: 'Search…',
  noResults: 'No emojis found',
  loading: 'Loading emojis…',
  loadError: 'Could not load the emojis',
  recent: 'Recently used',
  clear: 'Clear emoji',
  skinTone: 'Skin tone',
  chosen: 'Emoji: {emoji}',
  categories: 'Categories',
  smileys: 'Smileys & emotion',
  people: 'People & body',
  animals: 'Animals & nature',
  food: 'Food & drink',
  travel: 'Travel & places',
  activities: 'Activities',
  objects: 'Objects',
  symbols: 'Symbols',
  flags: 'Flags',
  tone0: 'Default skin tone',
  tone1: 'Light skin tone',
  tone2: 'Medium-light skin tone',
  tone3: 'Medium skin tone',
  tone4: 'Medium-dark skin tone',
  tone5: 'Dark skin tone',
};
