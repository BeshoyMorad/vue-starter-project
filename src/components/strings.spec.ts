import { describe, it, expect } from 'vitest';

// Components take UI text through props with English defaults (see `src/utils/labels.ts`).
// This keeps new literal text out of templates: text goes in a prop default or a `labels.ts` file.

const STATIC_TEXT_ATTRIBUTE = /\s(aria-label|title|alt|placeholder)="[^"]*[A-Za-z]{3,}[^"]*"/g;

// A placeholder that shows an example value, not a sentence.
const ALLOWED_ATTRIBUTES = ['placeholder="https://example.com"'];

const sources = import.meta.glob<string>('./**/*.vue', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const files = Object.entries(sources);

const templateOf = (source: string) =>
  source.replace(/\r\n/g, '\n').match(/<template>([\s\S]*)<\/template>\s*(<style|$)/)?.[1] ?? '';

const textNodes = (source: string) =>
  templateOf(source)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^<>]*?(?:"[^"]*"[^<>]*?)*>/g, '\0')
    .split('\0')
    .map((chunk) => chunk.trim().replace(/\s+/g, ' '))
    .filter((chunk) => /[A-Za-z]{3,}/.test(chunk) && !chunk.includes('{{'));

const staticAttributes = (source: string) =>
  [...templateOf(source).matchAll(STATIC_TEXT_ATTRIBUTE)]
    .map((match) => match[0].trim())
    .filter((attribute) => !ALLOWED_ATTRIBUTES.includes(attribute));

describe('components have no literal UI text in templates', () => {
  it('has source files to check', () => {
    expect(files.length).toBeGreaterThan(100);
  });

  it.each(files)('%s has no bare text', (_name, source) => {
    expect(textNodes(source)).toEqual([]);
  });

  it.each(files)('%s has no literal aria-label, title, alt or placeholder', (_name, source) => {
    expect(staticAttributes(source)).toEqual([]);
  });
});
