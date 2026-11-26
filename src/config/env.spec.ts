import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// `config/env.ts` validates on import, so each case re-imports it with different variables.
// This is the behavior a `defineEnv(schema, source)` factory has to keep.

const load = async () => {
  vi.resetModules();
  return (await import('./env')).config;
};

const stub = (vars: Record<string, string | undefined>) => {
  Object.entries(vars).forEach(([key, value]) => vi.stubEnv(key, value));
};

describe('config/env', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('exposes the validated variables', async () => {
    stub({
      VITE_API_BASE_URL: 'https://api.test/',
      VITE_APP_ENV: 'staging',
      VITE_ENABLE_DEVTOOLS: 'true',
    });

    expect(await load()).toEqual({
      apiBaseUrl: 'https://api.test/',
      env: 'staging',
      enableDevtools: true,
    });
  });

  it('defaults the environment to development and devtools to off', async () => {
    stub({
      VITE_API_BASE_URL: 'https://api.test/',
      VITE_APP_ENV: undefined,
      VITE_ENABLE_DEVTOOLS: undefined,
    });

    expect(await load()).toMatchObject({ env: 'development', enableDevtools: false });
  });

  it.each([
    ['true', true],
    ['false', false],
    ['anything else', false],
  ])('reads VITE_ENABLE_DEVTOOLS=%s as %s', async (value, expected) => {
    stub({ VITE_API_BASE_URL: 'https://api.test/', VITE_ENABLE_DEVTOOLS: value });

    expect((await load()).enableDevtools).toBe(expected);
  });

  it('throws and logs every problem when the API url is missing', async () => {
    stub({ VITE_API_BASE_URL: '' });

    await expect(load()).rejects.toThrow('Fix environment variables before starting');
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('Invalid or missing'));
  });

  it('throws for an unknown environment name', async () => {
    stub({ VITE_API_BASE_URL: 'https://api.test/', VITE_APP_ENV: 'prod' });

    await expect(load()).rejects.toThrow('Fix environment variables before starting');
  });
});
