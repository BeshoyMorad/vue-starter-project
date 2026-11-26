import { afterEach, describe, expect, it, vi } from 'vitest';

// A server render has no `document`. Importing the composable there must not throw.

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
  document.documentElement.removeAttribute('data-theme');
});

describe('useDarkTheme', () => {
  it('loads where there is no document (server rendering)', async () => {
    vi.resetModules();
    vi.stubGlobal('document', undefined);

    await expect(import('./useDarkTheme')).resolves.toHaveProperty('useDarkTheme');
  });

  it('writes the chosen theme on the page and removes it when the choice is cleared', async () => {
    const { useDarkTheme } = await import('./useDarkTheme');
    const { theme, toggleDark } = useDarkTheme();

    theme.value = 'dark';
    await vi.waitFor(() => expect(document.documentElement.dataset.theme).toBe('dark'));

    toggleDark();
    await vi.waitFor(() => expect(document.documentElement.dataset.theme).toBe('light'));

    theme.value = null;
    await vi.waitFor(() => expect(document.documentElement.hasAttribute('data-theme')).toBe(false));
  });
});
