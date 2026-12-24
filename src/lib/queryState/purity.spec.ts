import { describe, it, expect } from 'vitest';

// `lib/queryState` ships in the framework-free core package: no framework, app or UI imports.

const FORBIDDEN = ['vue', 'react', '@tanstack/', '@vueuse/', 'axios', 'pinia', '@/'];
const sources = import.meta.glob<string>('./*.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const files = Object.entries(sources).filter(([name]) => !name.endsWith('.spec.ts'));

describe('lib/queryState is framework-free', () => {
  it('has source files', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('%s imports nothing from a framework or the app', (_name, source) => {
    const imports = [...source.matchAll(/from\s+['"]([^'"]+)['"]/g)].map((m) => m[1] ?? '');
    const bad = imports.filter((spec) => FORBIDDEN.some((f) => spec === f || spec.startsWith(f)));
    expect(bad).toEqual([]);
  });
});
