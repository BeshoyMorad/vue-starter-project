import { describe, it, expect } from 'vitest';

// Components use logical Tailwind classes (`ps-`, `pe-`, `start-`, `end-`, `text-start`, ...) so
// they mirror in RTL. Physical classes that are intentional (centering, popover sides) are
// not matched; arrow icons must flip with `rtl:`.

const PHYSICAL = [
  /(?<![\w-])-?(pl|pr|ml|mr|left|right)-(?!1\/2|\[50%\])(?=[\d[])/g,
  /(?<![\w-])(rounded|border)-(l|r)(?=[\s'"-]|$)/g,
  /(?<![\w-])text-(left|right)(?![\w-])/g,
];

const ARROW = /hugeicons--arrow-(left|right)-01/;

const sources = import.meta.glob<string>('./**/*.vue', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const files = Object.entries(sources);

const physicalClasses = (source: string) =>
  source
    .split('\n')
    .filter((line) => !line.includes('slide-in-from-') && !line.includes('data-[side='))
    .flatMap((line) => PHYSICAL.flatMap((pattern) => [...line.matchAll(pattern)].map((m) => m[0])));

const unflippedArrows = (source: string) =>
  source.split('\n').filter((line) => ARROW.test(line) && !line.includes('rtl:'));

describe('components mirror in RTL', () => {
  it('has source files to check', () => {
    expect(files.length).toBeGreaterThan(100);
  });

  it.each(files)('%s uses logical classes', (_name, source) => {
    expect(physicalClasses(source)).toEqual([]);
  });

  it.each(files)('%s flips directional arrows', (_name, source) => {
    expect(unflippedArrows(source)).toEqual([]);
  });
});
