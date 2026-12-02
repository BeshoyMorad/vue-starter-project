import { describe, it, expect, vi } from 'vitest';

// The translator hook is the only link between the yup helpers and an i18n library.

const fresh = async () => {
  vi.resetModules();
  return import('./translate');
};

describe('yup translator', () => {
  it('answers in English when nothing was registered', async () => {
    const { yupT } = await fresh();

    expect(yupT('yup.mixed.required', { path: 'Email' })).toBe('Email is required');
  });

  it('passes the key and values to the registered translator', async () => {
    const { setYupTranslator, yupT } = await fresh();
    const translate = vi.fn(() => 'translated');
    setYupTranslator(translate);

    expect(yupT('a.b', { path: 'Email' })).toBe('translated');
    expect(translate).toHaveBeenCalledWith('a.b', { path: 'Email' });
  });

  it('uses the latest translator', async () => {
    const { setYupTranslator, yupT } = await fresh();
    setYupTranslator(() => 'first');
    setYupTranslator(() => 'second');

    expect(yupT('k')).toBe('second');
  });
});

describe('independence from the i18n library', () => {
  const sources = import.meta.glob<string>(['./locale.ts', './methods.ts', './translate.ts'], {
    query: '?raw',
    import: 'default',
    eager: true,
  });

  it.each(Object.entries(sources))('%s does not import the app i18n', (_name, source) => {
    expect(source).not.toMatch(/from\s+['"](@\/locales|vue-i18n)['"]/);
  });
});
