import { describe, it, expect, afterEach, vi } from 'vitest';
import i18n from '@/locales';
import { hashKey } from '@tanstack/vue-query';
import { queryClient } from '@/config/queryClient';
import { createQueryClient, errorStatus, shouldRetry } from './queryClient';

// Characterization specs for the shared query client. The locale is part of every cache key,
// which is why this file imports i18n today; a `createQueryClient({ keyScope })` must keep it.

const queries = queryClient.getDefaultOptions().queries ?? {};
const hash = (key: string[]) => {
  if (!queries.queryKeyHashFn) throw new Error('queryKeyHashFn is not configured');
  return queries.queryKeyHashFn(key);
};
const setLocale = (locale: string) => {
  (i18n.global.locale as { value: string }).value = locale;
};

describe('queryClient', () => {
  const original = i18n.global.locale.value;

  afterEach(() => {
    setLocale(original);
  });

  it('uses the shared defaults', () => {
    expect(queries.staleTime).toBe(60_000);
    expect(queries.retry).toBe(shouldRetry);
    expect(queries.refetchOnWindowFocus).toBe(true);
  });

  it('gives the same key the same hash within one locale', () => {
    setLocale('en');

    expect(hash(['users', 'list'])).toBe(hash(['users', 'list']));
  });

  it('gives the same key a different hash in each locale', () => {
    setLocale('en');
    const en = hash(['users', 'list']);
    setLocale('ar');
    const ar = hash(['users', 'list']);

    expect(en).not.toBe(ar);
  });

  it('gives different keys different hashes', () => {
    setLocale('en');

    expect(hash(['users'])).not.toBe(hash(['orders']));
  });
});

describe('createQueryClient', () => {
  const hashWith = (client: ReturnType<typeof createQueryClient>, key: string[]) => {
    const fn = client.getDefaultOptions().queries?.queryKeyHashFn;
    if (!fn) throw new Error('queryKeyHashFn is not configured');
    return fn(key);
  };

  it('uses the same defaults without a key scope', () => {
    const queries = createQueryClient().getDefaultOptions().queries;

    expect(queries?.staleTime).toBe(60_000);
    expect(queries?.retry).toBe(shouldRetry);
    expect(queries?.refetchOnWindowFocus).toBe(true);
    expect(createQueryClient().getDefaultOptions().mutations?.retry).toBe(false);
  });

  it('hashes plain keys when there is no key scope', () => {
    const client = createQueryClient();

    expect(hashWith(client, ['users'])).toBe(hashKey(['users']));
  });

  it('mixes the key scope into the hash and re-reads it every time', () => {
    let scope = 'a';
    const client = createQueryClient({ keyScope: () => scope });
    const first = hashWith(client, ['users']);

    scope = 'b';

    expect(hashWith(client, ['users'])).not.toBe(first);
    scope = 'a';
    expect(hashWith(client, ['users'])).toBe(first);
  });

  it('creates independent clients', () => {
    expect(createQueryClient()).not.toBe(createQueryClient());
  });
});

const httpError = (status: number) =>
  Object.assign(new Error(`HTTP ${status}`), { response: { status } });

describe('query retries', () => {
  it.each([400, 401, 403, 404, 422])(
    'never retries a %i: the same request gets the same answer',
    (status) => {
      expect(shouldRetry(0, httpError(status))).toBe(false);
    }
  );

  it.each([408, 429, 500, 503])('retries a %i up to three times', (status) => {
    expect(shouldRetry(0, httpError(status))).toBe(true);
    expect(shouldRetry(2, httpError(status))).toBe(true);
    expect(shouldRetry(3, httpError(status))).toBe(false);
  });

  it('retries network errors (no status)', () => {
    expect(shouldRetry(0, new Error('Network Error'))).toBe(true);
  });

  it('reads the status from Axios errors and from fetch wrappers', () => {
    expect(errorStatus(httpError(404))).toBe(404);
    expect(errorStatus({ status: 410 })).toBe(410);
    expect(errorStatus('nope')).toBeUndefined();
  });

  it('a real query that gets a 404 calls the server once', async () => {
    const client = createQueryClient();
    const fetcher = vi.fn(() => Promise.reject(httpError(404)));
    const query = client.getQueryCache().build(client, {
      queryKey: ['missing'],
      queryFn: fetcher,
      retryDelay: 0,
    });

    await query.fetch().catch(() => undefined);

    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('a real query that gets a 503 calls the server four times (one try and three retries)', async () => {
    const client = createQueryClient();
    const fetcher = vi.fn(() => Promise.reject(httpError(503)));
    const query = client.getQueryCache().build(client, {
      queryKey: ['down'],
      queryFn: fetcher,
      retryDelay: 0,
    });

    await query.fetch().catch(() => undefined);

    expect(fetcher).toHaveBeenCalledTimes(4);
  });
});

describe('mutation errors', () => {
  const run = async (client: ReturnType<typeof createQueryClient>, onError?: () => void) => {
    const mutationFn = vi.fn(() => Promise.reject(httpError(422)));
    const mutation = client.getMutationCache().build(client, { mutationFn, onError });
    await mutation.execute(undefined).catch(() => undefined);
    return mutationFn;
  };

  it('are shown once, and never retried, when the mutation has no onError', async () => {
    const onMutationError = vi.fn();
    const mutationFn = await run(createQueryClient({ onMutationError }));

    expect(mutationFn).toHaveBeenCalledTimes(1);
    expect(onMutationError).toHaveBeenCalledTimes(1);
  });

  it('are left to the mutation when it has its own onError', async () => {
    const onMutationError = vi.fn();
    const own = vi.fn();
    await run(createQueryClient({ onMutationError }), own);

    expect(own).toHaveBeenCalledTimes(1);
    expect(onMutationError).not.toHaveBeenCalled();
  });
});
