import { describe, it, expect } from 'vitest';

// `lib/upload` is the part of the upload stack that must survive swapping the HTTP client, the
// storage provider or the UI framework. This keeps library and app imports out of it.

const FORBIDDEN = [
  'vue',
  'vue-router',
  'pinia',
  'axios',
  '@tanstack/',
  '@vueuse/',
  'vue-i18n',
  'vue-sonner',
  'vee-validate',
  'yup',
  '@/',
];

const sources = import.meta.glob<string>('./*.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const files = Object.entries(sources).filter(([name]) => !name.endsWith('.spec.ts'));

const importsOf = (source: string) =>
  [...source.matchAll(/from\s+['"]([^'"]+)['"]/g)].map((match) => match[1] ?? '');

describe('lib/upload purity', () => {
  it('has source files to check', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('%s imports only from this folder', (_name, source) => {
    const forbidden = importsOf(source).filter((spec) =>
      FORBIDDEN.some((name) => spec === name || spec.startsWith(name))
    );

    expect(forbidden).toEqual([]);
  });
});
