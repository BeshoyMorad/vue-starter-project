import { describe, it, expect } from 'vitest';
import {
  findBySelection,
  groupEmojis,
  normalizeEmojis,
  resolveEmojiLocale,
  searchEmojis,
  selectionFor,
  type RawEmoji,
} from './emojiData';

const raw: RawEmoji[] = [
  { hexcode: '1F1E6', label: 'regional indicator A', unicode: '🇦' }, // no group: dropped
  { hexcode: '1F3FB', label: 'light skin tone', unicode: '🏻', group: 2, order: 1 }, // swatch: dropped
  {
    hexcode: '1F44B',
    label: 'waving hand',
    unicode: '👋',
    group: 1,
    order: 20,
    tags: ['hello', 'wave'],
    skins: [
      { hexcode: '1F44B-1F3FB', label: 'waving hand: light skin tone', unicode: '👋🏻' },
      { hexcode: '1F44B-1F3FF', label: 'waving hand: dark skin tone', unicode: '👋🏿' },
    ],
  },
  { hexcode: '1F600', label: 'grinning face', unicode: '😀', group: 0, order: 10, tags: ['smile'] },
  {
    hexcode: '1F91D',
    label: 'handshake',
    unicode: '🤝',
    group: 1,
    order: 30,
    skins: [
      // Two different tones: not a tone of its own.
      { hexcode: '1F91D-1F3FB-200D-1F3FF', label: 'mixed', unicode: 'x' },
    ],
  },
];

describe('normalizeEmojis', () => {
  const items = normalizeEmojis(raw);

  it('keeps only the shown groups, in the Unicode order', () => {
    expect(items.map((i) => i.emoji)).toEqual(['😀', '👋', '🤝']);
  });

  it('maps the single-tone variants and skips mixed ones', () => {
    const wave = items.find((i) => i.hexcode === '1F44B')!;
    expect(Object.keys(wave.skins)).toEqual(['1', '5']);
    expect(Object.keys(items.find((i) => i.hexcode === '1F91D')!.skins)).toEqual([]);
  });

  it('groups by key', () => {
    const groups = groupEmojis(items);
    expect(groups.smileys).toHaveLength(1);
    expect(groups.people).toHaveLength(2);
    expect(groups.flags).toEqual([]);
  });
});

describe('selectionFor', () => {
  const wave = normalizeEmojis(raw).find((i) => i.hexcode === '1F44B')!;

  it('gives the skin of the tone, the default for tone 0 or a tone it lacks', () => {
    expect(selectionFor(wave, 5).emoji).toBe('👋🏿');
    expect(selectionFor(wave, 0).emoji).toBe('👋');
    expect(selectionFor(wave, 3).emoji).toBe('👋');
  });
});

describe('searchEmojis', () => {
  const items = normalizeEmojis(raw);

  it('matches the name and the tags, every word', () => {
    expect(searchEmojis(items, 'WAVE').map((i) => i.emoji)).toEqual(['👋']);
    expect(searchEmojis(items, 'waving hello').map((i) => i.emoji)).toEqual(['👋']);
    expect(searchEmojis(items, 'smile').map((i) => i.emoji)).toEqual(['😀']);
    expect(searchEmojis(items, 'waving smile')).toEqual([]);
  });

  it('returns nothing for an empty query and respects the limit', () => {
    expect(searchEmojis(items, '   ')).toEqual([]);
    expect(searchEmojis(items, 'a', 1)).toHaveLength(1);
  });
});

describe('findBySelection', () => {
  it('finds an emoji by its character, skin tone variants too', () => {
    const items = normalizeEmojis(raw);
    expect(findBySelection(items, '😀')?.hexcode).toBe('1F600');
    expect(findBySelection(items, '👋🏿')?.hexcode).toBe('1F44B-1F3FF');
    expect(findBySelection(items, 'nope')).toBeNull();
  });
});

describe('resolveEmojiLocale', () => {
  it('maps regions, Chinese variants and unknown languages', () => {
    expect(resolveEmojiLocale('fr-CA')).toBe('fr');
    expect(resolveEmojiLocale('en-GB')).toBe('en-gb');
    expect(resolveEmojiLocale('zh-TW')).toBe('zh-hant');
    expect(resolveEmojiLocale('ar')).toBe('en');
    expect(resolveEmojiLocale(undefined)).toBe('en');
  });
});
