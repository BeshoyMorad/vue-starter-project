import type { ApiErrorResponse } from '@/types/api';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { AxiosError, type AxiosResponse } from 'axios';
import {
  applyApiErrorToForm,
  getApiError,
  getApiErrorMessage,
  getApiErrorStatus,
  getApiFieldErrors,
  isCancelledError,
  resolveApiError,
  pickFormFieldErrors,
  resetApiErrorReader,
  setApiErrorReader,
  flattenErrors,
} from './apiError';

const DEFAULT_MESSAGE = 'Something went wrong. Please try again.';

function axiosError(data: Partial<ApiErrorResponse> | undefined, status = 422): AxiosError {
  const response = { data, status, statusText: '', headers: {}, config: {} } as AxiosResponse;
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, response);
}

describe('getApiError', () => {
  it('returns the response body of an Axios error', () => {
    const body = { message: 'Nope', statusCode: 400 };

    expect(getApiError(axiosError(body, 400))).toEqual(body);
  });

  it('returns undefined for anything that is not an Axios error', () => {
    expect(getApiError(new Error('x'))).toBeUndefined();
    expect(getApiError('x')).toBeUndefined();
    expect(getApiError(null)).toBeUndefined();
  });
});

describe('getApiErrorMessage', () => {
  it('prefers the message in the response body', () => {
    expect(getApiErrorMessage(axiosError({ message: 'Email taken' }))).toBe('Email taken');
  });

  it('falls back when an Axios error has no message in the body', () => {
    expect(getApiErrorMessage(axiosError({}))).toBe(DEFAULT_MESSAGE);
    expect(getApiErrorMessage(axiosError(undefined))).toBe(DEFAULT_MESSAGE);
  });

  it('uses a custom fallback', () => {
    expect(getApiErrorMessage(axiosError({}), 'Custom')).toBe('Custom');
  });

  it('uses the message of a plain Error', () => {
    expect(getApiErrorMessage(new Error('boom'))).toBe('boom');
  });

  it('falls back for unknown values', () => {
    expect(getApiErrorMessage('x')).toBe(DEFAULT_MESSAGE);
    expect(getApiErrorMessage(undefined, 'Custom')).toBe('Custom');
  });
});

// The flattening itself is covered by the flattenErrors tests below. These cover how the
// Axios error reaches it.
describe('getApiFieldErrors', () => {
  it('flattens the errors in the response body', () => {
    const err = axiosError({
      message: 'Invalid',
      errors: { email: ['Invalid email'], 'wallets.0.address': 'Bad' },
    });

    expect(getApiFieldErrors(err)).toEqual({
      email: 'Invalid email',
      'wallets.0.address': 'Bad',
      'wallets[0].address': 'Bad',
    });
  });

  it('returns undefined when there is nothing to map', () => {
    expect(getApiFieldErrors(axiosError({ message: 'x', errors: {} }))).toBeUndefined();
    expect(getApiFieldErrors(axiosError({ message: 'x' }))).toBeUndefined();
    expect(
      getApiFieldErrors(axiosError({ message: 'x', errors: 'oops' as never }))
    ).toBeUndefined();
  });

  it('returns undefined for non-Axios errors', () => {
    expect(getApiFieldErrors(new Error('x'))).toBeUndefined();
  });
});

describe('applyApiErrorToForm', () => {
  it('sets field errors on the form', () => {
    const setErrors = vi.fn();

    applyApiErrorToForm(axiosError({ errors: { email: 'Invalid' } }), setErrors, 'password');

    expect(setErrors).toHaveBeenCalledWith({ email: 'Invalid' });
    expect(setErrors).toHaveBeenCalledTimes(1);
  });

  it('puts a generic error on the fallback field', () => {
    const setErrors = vi.fn();

    applyApiErrorToForm(axiosError({ message: 'Invalid email or password' }), setErrors, 'email');

    expect(setErrors).toHaveBeenCalledWith({ email: 'Invalid email or password' });
  });

  it('does nothing for a generic error without a fallback field', () => {
    const setErrors = vi.fn();

    applyApiErrorToForm(axiosError({ message: 'Invalid' }), setErrors);

    expect(setErrors).not.toHaveBeenCalled();
  });

  it('uses the default message for an unknown error on the fallback field', () => {
    const setErrors = vi.fn();

    applyApiErrorToForm('x', setErrors, 'email');

    expect(setErrors).toHaveBeenCalledWith({ email: DEFAULT_MESSAGE });
  });

  it('does not throw without a setErrors function', () => {
    expect(() => applyApiErrorToForm(axiosError({}), undefined as never)).not.toThrow();
  });
});

// ofetch and $fetch throw an error with the parsed body in `data` and a `statusCode`; other
// clients can be taught with `setApiErrorReader`.
function fetchError(data: unknown, statusCode = 422) {
  return Object.assign(new Error('fetch failed'), { data, statusCode });
}

afterEach(resetApiErrorReader);

describe('apiError with an ofetch style error', () => {
  const body = { message: 'Bad input', statusCode: 422, errors: { email: ['Taken'] } };

  it('reads the body, the message and the field errors', () => {
    expect(getApiError(fetchError(body))).toEqual(body);
    expect(getApiErrorMessage(fetchError(body))).toBe('Bad input');
    expect(getApiFieldErrors(fetchError(body))).toEqual({ email: 'Taken' });
  });

  it('uses the fallback for an HTTP error without a message, and the error text for a plain Error', () => {
    expect(getApiErrorMessage(fetchError(undefined, 500), 'Oops')).toBe('Oops');
    expect(getApiErrorMessage(new Error('plain'), 'Oops')).toBe('plain');
    expect(getApiError(new Error('plain'))).toBeUndefined();
  });

  it('puts the errors on a form', () => {
    const setErrors = vi.fn();
    applyApiErrorToForm(fetchError(body), setErrors, undefined);

    expect(setErrors).toHaveBeenCalledWith({ email: 'Taken' });
  });
});

describe('setApiErrorReader', () => {
  class MyHttpError extends Error {
    payload: { detail: string };

    constructor(payload: { detail: string }) {
      super('boom');
      this.payload = payload;
    }
  }

  it('teaches apiError a client it does not know, and reset brings the default back', () => {
    setApiErrorReader((err) =>
      err instanceof MyHttpError
        ? { body: { message: err.payload.detail, statusCode: 400 } }
        : undefined
    );

    expect(getApiErrorMessage(new MyHttpError({ detail: 'Custom' }))).toBe('Custom');
    // A reader that does not recognize an error leaves it to the plain Error path.
    expect(getApiErrorMessage(axiosError({ message: 'from axios' }))).toBe('Request failed');

    resetApiErrorReader();
    expect(getApiErrorMessage(axiosError({ message: 'from axios' }))).toBe('from axios');
  });
});

describe('flattenErrors', () => {
  it('maps flat string errors', () => {
    expect(flattenErrors({ email: 'Invalid email', name: 'Required' })).toEqual({
      email: 'Invalid email',
      name: 'Required',
    });
  });

  it('takes the first string of an array', () => {
    expect(flattenErrors({ email: ['Invalid email', 'Too short'] })).toEqual({
      email: 'Invalid email',
    });
  });

  it('joins nested object keys with dots', () => {
    expect(flattenErrors({ user: { profile: { name: 'Required' } } })).toEqual({
      'user.profile.name': 'Required',
    });
  });

  it('adds a bracket-notation alias for a numeric segment in the middle of a path', () => {
    expect(flattenErrors({ 'wallets.0.publicAddress': 'Invalid' })).toEqual({
      'wallets.0.publicAddress': 'Invalid',
      'wallets[0].publicAddress': 'Invalid',
    });
  });

  it('adds a bracket-notation alias for a trailing numeric segment', () => {
    expect(flattenErrors({ 'tags.1': 'Invalid' })).toEqual({
      'tags.1': 'Invalid',
      'tags[1]': 'Invalid',
    });
  });

  it('walks arrays of objects using the index in the path', () => {
    expect(flattenErrors({ wallets: [{ publicAddress: 'Invalid' }] })).toEqual({
      'wallets.0.publicAddress': 'Invalid',
      'wallets[0].publicAddress': 'Invalid',
    });
  });

  it('keeps both the first string and the object items of a mixed array', () => {
    expect(flattenErrors({ items: ['Bad list', { name: 'Required' }] })).toEqual({
      items: 'Bad list',
      'items.1.name': 'Required',
      'items[1].name': 'Required',
    });
  });

  it('skips a top-level message key but keeps a nested one', () => {
    expect(flattenErrors({ message: 'General', email: 'Invalid' })).toEqual({ email: 'Invalid' });
    expect(flattenErrors({ meta: { message: 'Nested' } })).toEqual({ 'meta.message': 'Nested' });
  });

  it('ignores values that are not strings, arrays or objects', () => {
    expect(flattenErrors({ a: 1, b: true, c: null })).toEqual({});
  });

  it.each([[undefined], [null], ['oops'], [42]])('returns an empty map for %j', (input) => {
    expect(flattenErrors(input)).toEqual({});
  });

  describe('independence from any framework', () => {
    const sources = import.meta.glob<string>('./apiError.ts', {
      query: '?raw',
      import: 'default',
      eager: true,
    });

    it('imports nothing (no HTTP client, form or UI library)', () => {
      expect(Object.values(sources)[0]?.match(/^\s*import\s/gm)).toBeNull();
    });
  });
});

describe('getApiErrorStatus and isCancelledError', () => {
  it('reads the status from Axios and from fetch-style errors', () => {
    expect(getApiErrorStatus(axiosError({}, 404))).toBe(404);
    expect(getApiErrorStatus({ statusCode: 500, data: {} })).toBe(500);
    expect(getApiErrorStatus(new Error('x'))).toBeUndefined();
  });

  it('knows aborted and cancelled requests', () => {
    expect(isCancelledError(new DOMException('x', 'AbortError'))).toBe(true);
    expect(isCancelledError({ code: 'ERR_CANCELED' })).toBe(true);
    expect(isCancelledError(axiosError({}))).toBe(false);
    expect(isCancelledError('x')).toBe(false);
  });
});

describe('pickFormFieldErrors', () => {
  it('keeps errors whose root field is shown, nested paths included', () => {
    expect(pickFormFieldErrors({ 'wallets[0].address': 'bad', other: 'x' }, ['wallets'])).toEqual({
      'wallets[0].address': 'bad',
    });
    expect(pickFormFieldErrors({ other: 'x' }, ['email'])).toBeUndefined();
  });
});

describe('resolveApiError', () => {
  it('gives the message, status and field errors in one go', () => {
    const result = resolveApiError(axiosError({ message: 'Invalid', errors: { email: 'Taken' } }));
    expect(result).toEqual({
      cancelled: false,
      status: 422,
      message: 'Invalid',
      fieldErrors: { email: 'Taken' },
    });
  });

  it('drops field errors for fields the form does not show; an empty list keeps all', () => {
    const error = axiosError({ errors: { email: 'Taken', hidden: 'x' } });
    expect(resolveApiError(error, { fields: ['email'] }).fieldErrors).toEqual({ email: 'Taken' });
    expect(resolveApiError(error, { fields: ['other'] }).fieldErrors).toBeUndefined();
    expect(resolveApiError(error, { fields: [] }).fieldErrors).toEqual({
      email: 'Taken',
      hidden: 'x',
    });
  });

  it('picks the message: backend, then status, then fallback, then a plain Error', () => {
    const options = { statusMessages: { 403: 'Not allowed' }, fallbackMessage: 'Fallback' };
    expect(resolveApiError(axiosError({ message: 'Own' }, 403), options).message).toBe('Own');
    expect(resolveApiError(axiosError({}, 403), options).message).toBe('Not allowed');
    expect(resolveApiError(axiosError({}, 500), options).message).toBe('Fallback');
    expect(resolveApiError(new Error('Offline'), options).message).toBe('Offline');
    expect(resolveApiError('weird').message).toBe(DEFAULT_MESSAGE);
  });

  it('flags a cancelled request', () => {
    expect(resolveApiError({ code: 'ERR_CANCELED' }).cancelled).toBe(true);
  });
});
