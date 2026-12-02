import { describe, it, expect } from 'vitest';

// The startup calls left in `main.ts`. Toasts, formatters and yup messages work without any; these
// make them speak the app language and attach the API behaviour. A project that changes them
// updates this list.

const sources = import.meta.glob<string>('./main.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const main = Object.values(sources)[0] ?? '';

describe('startup wiring in main.ts', () => {
  it.each([
    ['the language setup', /await setupI18n\(\);/],
    ['the API interceptors', /setupApiInterceptors\(api\);/],
  ])('registers %s', (_name, call) => {
    expect(main).toMatch(call);
  });

  it('registers before mounting the app', () => {
    const mountAt = main.indexOf('.mount(');

    expect(main.indexOf('setupI18n(')).toBeLessThan(mountAt);
    expect(main.indexOf('setupApiInterceptors(')).toBeLessThan(mountAt);
  });
});
