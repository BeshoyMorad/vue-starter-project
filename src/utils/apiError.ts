/** The parts of the backend's error body this module reads. Extra fields are the app's to use. */
export interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string | string[]>;
}

export const DEFAULT_MESSAGE = 'Something went wrong. Please try again.';

/**
 * Reads the backend's error body out of whatever the HTTP client throws. Return `undefined` when
 * the error is not an HTTP error at all, and `{ body: undefined }` when it is but has no body
 * (a network failure). Replace it with `setApiErrorReader` for a client the default does not know.
 */
export type ApiErrorReader = (
  err: unknown
) => { body: ApiErrorBody | undefined; status?: number } | undefined;

/** Axios (`err.response.data`) and ofetch or $fetch (`err.data` with a `statusCode`). */
const defaultReader: ApiErrorReader = (err) => {
  if (typeof err !== 'object' || err === null) return undefined;
  const error = err as {
    isAxiosError?: boolean;
    response?: { data?: unknown; status?: unknown };
    data?: unknown;
    statusCode?: unknown;
  };
  const numeric = (value: unknown) => (typeof value === 'number' ? value : undefined);

  if (error.isAxiosError)
    return {
      body: error.response?.data as ApiErrorBody | undefined,
      status: numeric(error.response?.status),
    };
  if ('statusCode' in error && 'data' in error)
    return { body: error.data as ApiErrorBody | undefined, status: numeric(error.statusCode) };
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

/** The HTTP status of a failed request, when the client reports one (`undefined` for a network failure). */
export function getApiErrorStatus(err: unknown): number | undefined {
  return readError(err)?.status;
}

/** A request the app cancelled on purpose (an aborted fetch, an Axios cancel): not worth showing. */
export function isCancelledError(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) return false;
  const { name, code } = err as { name?: unknown; code?: unknown };
  return name === 'AbortError' || name === 'CanceledError' || code === 'ERR_CANCELED';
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

/** "wallets.0.publicAddress" / "wallets[0].publicAddress" -> "wallets" */
function getRootField(path: string): string {
  return path.split(/[.[]/)[0] ?? path;
}

/**
 * Keeps only the field errors whose root field matches one of the form's fields, so errors
 * aren't set on fields nobody can see. `formFields` may be root names or nested paths
 * (e.g. `wallets[0].address`); both sides are compared by their root field.
 */
export function pickFormFieldErrors(
  fieldErrors: Record<string, string> | undefined,
  formFields: string[]
): Record<string, string> | undefined {
  if (!fieldErrors) {
    return undefined;
  }

  const known = new Set(formFields.map(getRootField));
  const matched = Object.fromEntries(
    Object.entries(fieldErrors).filter(([path]) => known.has(getRootField(path)))
  );
  return Object.keys(matched).length > 0 ? matched : undefined;
}

export interface ResolveApiErrorOptions {
  /**
   * Names (or nested paths) of the fields the form shows. Field errors for other names are
   * dropped, so nobody gets an error they cannot see. Leave it out to keep every field error.
   */
  fields?: string[];
  /** Used when the error carries no message of its own. */
  fallbackMessage?: string;
  /** Messages by HTTP status, used when the backend sent no message: `{ 403: 'Not allowed' }`. */
  statusMessages?: Record<number, string>;
}

export interface ApiErrorResolution {
  /** The error is a cancelled request: show nothing. */
  cancelled: boolean;
  status: number | undefined;
  /** What to tell the user when there is no field to put it on. Always set. */
  message: string;
  /** Errors that belong to the form's fields (flat paths, first message each), when there are any. */
  fieldErrors: Record<string, string> | undefined;
}

/**
 * Reads everything a screen needs from a failed request in one go: whether to ignore it, its
 * status, a message to show, and the errors that belong to the form. Where they are shown (an
 * alert, a toast, the fields) is the caller's choice; `useApiErrorState` does it for you.
 */
export function resolveApiError(
  err: unknown,
  options: ResolveApiErrorOptions = {}
): ApiErrorResolution {
  const status = getApiErrorStatus(err);
  const fallback = options.fallbackMessage ?? DEFAULT_MESSAGE;
  const backendMessage = readError(err)?.body?.message;
  const byStatus = status === undefined ? undefined : options.statusMessages?.[status];
  const fields = options.fields?.length ? options.fields : undefined;
  const fieldErrors = getApiFieldErrors(err);

  return {
    cancelled: isCancelledError(err),
    status,
    message: backendMessage ?? byStatus ?? getApiErrorMessage(err, fallback),
    fieldErrors: fields ? pickFormFieldErrors(fieldErrors, fields) : fieldErrors,
  };
}

/**
 * Applies a backend error to a form (vee-validate's `setErrors`, or a loop over react-hook-form's `setError`): field-level validation errors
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
