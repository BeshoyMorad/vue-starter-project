import { describe, it, expect } from 'vitest';

// Components must not reach into app code (stores, router, env, locales, API client, pages).
// Kit composables and utils (`@/composables`, `@/utils`, `@/lib`) are allowed; they ship with the kit.
// `LanguageSwitcher` belongs to the app shell and is the one allowed exception.

const APP_LAYER = [
  '@/stores',
  '@/router',
  '@/config',
  '@/locales',
  '@/lib/api',
  '@/modules',
  '@/pages',
  '@/services',
];

const ALLOWED: Record<string, string[]> = {
  './LanguageSwitcher.vue': ['@/locales/config'],
};

const sources = import.meta.glob<string>('./**/*.{vue,ts}', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const files = Object.entries(sources).filter(
  ([name]) => !name.endsWith('.spec.ts') && name !== './index.ts'
);

const importsOf = (source: string) =>
  [...source.matchAll(/from\s+['"]([^'"]+)['"]/g)].map((match) => match[1] ?? '');

describe('components do not depend on app code', () => {
  it('has source files to check', () => {
    expect(files.length).toBeGreaterThan(100);
  });

  it.each(files)('%s', (name, source) => {
    const allowed = ALLOWED[name] ?? [];
    const found = importsOf(source).filter(
      (spec) => APP_LAYER.some((layer) => spec.startsWith(layer)) && !allowed.includes(spec)
    );
    expect(found).toEqual([]);
  });
});
