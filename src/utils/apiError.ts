/** The parts of the backend's error body this module reads. Extra fields are the app's to use. */
export interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string | string[]>;
}

const DEFAULT_MESSAGE = 'Something went wrong. Please try again.';

/**
 * Reads the backend's error body out of whatever the HTTP client throws. Return `undefined` when
 * the error is not an HTTP error at all, and `{ body: undefined }` when it is but has no body
 * (a network failure). Replace it with `setApiErrorReader` for a client the default does not know.
 */
export type ApiErrorReader = (err: unknown) => { body: ApiErrorBody | undefined } | undefined;

/** Axios (`err.response.data`) and ofetch or $fetch (`err.data` with a `statusCode`). */
const defaultReader: ApiErrorReader = (err) => {
  if (typeof err !== 'object' || err === null) return undefined;
  const error = err as { isAxiosError?: boolean; response?: { data?: unknown }; data?: unknown };

  if (error.isAxiosError) return { body: error.response?.data as ApiErrorBody | undefined };
  if ('statusCode' in error && 'data' in error)
    return { body: error.data as ApiErrorBody | undefined };
  return undefined;
};

let readError: ApiErrorReader = defaultReader;

/** Teaches `apiError` how your HTTP client reports an error body. Call it once at startup. */
export function setApiErrorReader(reader: ApiErrorReader): void {
  readError = reader;
}

export function resetApiErrorReader(): void {
  readError = defaultReader;
}

export function getApiError(err: unknown) {
  return readError(err)?.body;
}

export function getApiErrorMessage(err: unknown, fallback = DEFAULT_MESSAGE): string {
  const read = readError(err);
  if (read) {
    return read.body?.message ?? fallback;
  }

  if (err instanceof Error) {
    return err.message;
  }

  return fallback;
}

export function getApiFieldErrors(err: unknown): Record<string, string> | undefined {
  const errors = readError(err)?.body?.errors;
  if (!errors || typeof errors !== 'object') {
    return undefined;
  }

  const flattened = flattenErrors(errors);
  return Object.keys(flattened).length > 0 ? flattened : undefined;
}

/**
 * Applies a backend error to a vee-validate form: field-level validation errors
 * are set on their matching inputs, and generic/non-field errors (e.g. "Invalid
 * email or password") fall back to `fallbackField` so they're still surfaced
 * under a related input instead of a toast.
 */
export function applyApiErrorToForm<TValues extends Record<string, unknown>>(
  err: unknown,
  setErrors: (errors: Record<string, string | string[]>) => void,
  fallbackField?: Extract<keyof TValues, string>
): void {
  if (!setErrors) {
    return;
  }

  const fieldErrors = getApiFieldErrors(err);

  if (fieldErrors && Object.keys(fieldErrors).length > 0) {
    setErrors(fieldErrors);
    return;
  }

  if (fallbackField) {
    setErrors({ [fallbackField]: getApiErrorMessage(err) });
  }
}

// Turns a backend validation-error object into the flat field-path map that form libraries expect.
/**
 * Recursively flattens nested error objects or arrays into vee-validate field paths.
 * Supports both dot notation ("wallets.0.publicAddress") and bracket notation ("wallets[0].publicAddress").
 */
export function flattenErrors(errors: unknown, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {};

  if (!errors || typeof errors !== 'object') {
    return result;
  }

  for (const [key, val] of Object.entries(errors)) {
    // Skip top-level generic "message" key if it's a sibling of field errors
    if (!prefix && key === 'message' && typeof val === 'string') {
      continue;
    }

    const currentPath = prefix ? `${prefix}.${key}` : key;

    if (typeof val === 'string') {
      result[currentPath] = val;
      const bracketPath = currentPath.replace(/\.(\d+)\./g, '[$1].').replace(/\.(\d+)$/, '[$1]');
      if (bracketPath !== currentPath) {
        result[bracketPath] = val;
      }
    } else if (Array.isArray(val)) {
      const firstString = val.find((v) => typeof v === 'string');
      if (firstString) {
        result[currentPath] = firstString;
        const bracketPath = currentPath.replace(/\.(\d+)\./g, '[$1].').replace(/\.(\d+)$/, '[$1]');
        if (bracketPath !== currentPath) {
          result[bracketPath] = firstString;
        }
      }

      val.forEach((item, index) => {
        if (typeof item === 'object' && item !== null) {
          const itemPrefix = !prefix && key === 'message' ? '' : `${currentPath}.${index}`;
          Object.assign(result, flattenErrors(item, itemPrefix));
        }
      });
    } else if (typeof val === 'object' && val !== null) {
      Object.assign(result, flattenErrors(val, currentPath));
    }
  }

  return result;
}
