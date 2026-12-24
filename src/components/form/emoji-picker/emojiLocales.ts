import type { RawEmoji } from './emojiData';

/**
 * The emoji lists `emojibase-data` ships, one lazy chunk each: only the language in use is
 * downloaded. A language that is not here (Arabic, for one) falls back to English names.
 */
export const emojiLoaders: Record<string, () => Promise<{ default: readonly RawEmoji[] }>> = {
  bn: () => import('emojibase-data/bn/compact.json'),
  da: () => import('emojibase-data/da/compact.json'),
  de: () => import('emojibase-data/de/compact.json'),
  en: () => import('emojibase-data/en/compact.json'),
  'en-gb': () => import('emojibase-data/en-gb/compact.json'),
  es: () => import('emojibase-data/es/compact.json'),
  'es-mx': () => import('emojibase-data/es-mx/compact.json'),
  et: () => import('emojibase-data/et/compact.json'),
  fi: () => import('emojibase-data/fi/compact.json'),
  fr: () => import('emojibase-data/fr/compact.json'),
  hi: () => import('emojibase-data/hi/compact.json'),
  hu: () => import('emojibase-data/hu/compact.json'),
  it: () => import('emojibase-data/it/compact.json'),
  ja: () => import('emojibase-data/ja/compact.json'),
  ko: () => import('emojibase-data/ko/compact.json'),
  lt: () => import('emojibase-data/lt/compact.json'),
  ms: () => import('emojibase-data/ms/compact.json'),
  nb: () => import('emojibase-data/nb/compact.json'),
  nl: () => import('emojibase-data/nl/compact.json'),
  pl: () => import('emojibase-data/pl/compact.json'),
  pt: () => import('emojibase-data/pt/compact.json'),
  ru: () => import('emojibase-data/ru/compact.json'),
  sv: () => import('emojibase-data/sv/compact.json'),
  th: () => import('emojibase-data/th/compact.json'),
  uk: () => import('emojibase-data/uk/compact.json'),
  vi: () => import('emojibase-data/vi/compact.json'),
  zh: () => import('emojibase-data/zh/compact.json'),
  'zh-hant': () => import('emojibase-data/zh-hant/compact.json'),
};
