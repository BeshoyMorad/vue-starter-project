import { MutationCache, QueryClient, hashKey } from '@tanstack/vue-query';

export interface QueryClientOptions {
  /**
   * Extra value mixed into every query's cache key, evaluated each time a key is hashed. Use it
   * for anything that changes the response without being in the key (the locale, a tenant id).
   * Leave it out for plain keys.
   */
  keyScope?: () => string | undefined;
  /**
   * Shows a failed mutation to the user (for example as an error toast). It runs only for
   * mutations without their own `onError`, so a form that maps errors to its fields is left alone.
   */
  onMutationError?: (error: unknown) => void;
}

/** How many times a failed query is tried again. */
const MAX_RETRIES = 3;

/** Client errors that can succeed when tried again: timeout and too many requests. */
const RETRYABLE_CLIENT_ERRORS = new Set([408, 429]);

/** The HTTP status of a failed request: Axios (`response.status`) or fetch wrappers (`status`). */
export function errorStatus(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null) return undefined;
  const response: unknown = Reflect.get(error, 'response');
  const status: unknown =
    typeof response === 'object' && response !== null
      ? Reflect.get(response, 'status')
      : Reflect.get(error, 'status');
  return typeof status === 'number' ? status : undefined;
}

/**
 * Whether a failed query is worth another try. A 4xx means the request itself is wrong (not
 * found, forbidden, invalid): trying again gives the same answer and only delays the error.
 * Network errors and 5xx are tried again, up to `MAX_RETRIES`.
 */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  const status = errorStatus(error);
  const isClientError = status !== undefined && status >= 400 && status < 500;
  if (isClientError && !RETRYABLE_CLIENT_ERRORS.has(status)) return false;
  return failureCount < MAX_RETRIES;
}

/** Creates a query client with the app's defaults. Call it per request on the server (SSR). */
export function createQueryClient(options: QueryClientOptions = {}): QueryClient {
  const { keyScope, onMutationError } = options;

  return new QueryClient({
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        if (!mutation.options.onError) onMutationError?.(error);
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60, // 1 minute
        retry: shouldRetry,
        refetchOnWindowFocus: true,
        queryKeyHashFn: (queryKey) => hashKey(keyScope ? [keyScope(), ...queryKey] : queryKey),
      },
      // A mutation changes data on the server; repeating it on its own could do it twice.
      mutations: { retry: false },
    },
  });
}
