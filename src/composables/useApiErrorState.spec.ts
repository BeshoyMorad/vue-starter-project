import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { AxiosError, type AxiosResponse } from 'axios';
import { useApiErrorState } from './useApiErrorState';

const toast = vi.hoisted(() => vi.fn());
vi.mock('@/utils/toast', () => ({ error: toast }));

const failure = (data: unknown, status = 422) =>
  new AxiosError('failed', 'ERR_BAD_REQUEST', undefined, undefined, {
    data,
    status,
    statusText: '',
    headers: {},
    config: {},
  } as AxiosResponse);

afterEach(() => {
  toast.mockClear();
  document.body.innerHTML = '';
});

describe('useApiErrorState', () => {
  it('shows a message in the alert by default and clears it', () => {
    const state = useApiErrorState();
    state.handleApiError(failure({ message: 'Server says no' }, 500));
    expect(state.errorMessage.value).toBe('Server says no');
    expect(state.status.value).toBe(500);
    expect(state.hasError.value).toBe(true);
    state.clearError();
    expect(state.errorMessage.value).toBeNull();
    expect(state.hasError.value).toBe(false);
  });

  it('uses the fallback message, a per-call string, and status messages', () => {
    const state = useApiErrorState({
      fallbackMessage: 'Default',
      statusMessages: { 403: 'Not allowed' },
    });
    state.handleApiError(failure(undefined, 500));
    expect(state.errorMessage.value).toBe('Default');
    state.handleApiError(failure(undefined, 500), 'Per call');
    expect(state.errorMessage.value).toBe('Per call');
    state.handleApiError(failure({}, 403));
    expect(state.errorMessage.value).toBe('Not allowed');
    state.handleApiError(failure({ message: 'Own text' }, 403));
    expect(state.errorMessage.value).toBe('Own text');
  });

  it('toasts instead of the alert when display is toast, per hook or per call', () => {
    const state = useApiErrorState({ display: 'toast' });
    state.handleApiError(failure({ message: 'Boom' }, 500));
    expect(toast).toHaveBeenCalledWith('Boom');
    expect(state.errorMessage.value).toBeNull();
    state.handleApiError(failure({ message: 'Alert' }, 500), { display: 'alert' });
    expect(state.errorMessage.value).toBe('Alert');
  });

  it('puts backend field errors on the fields the form shows, and nothing in the alert', () => {
    const setErrors = vi.fn();
    const onFieldErrors = vi.fn();
    const state = useApiErrorState({ setErrors, fields: ['email'], onFieldErrors });
    state.handleApiError(failure({ errors: { email: ['Taken'], hidden: 'x' } }));
    expect(setErrors).toHaveBeenCalledWith({ email: 'Taken' });
    expect(onFieldErrors).toHaveBeenCalledWith({ email: 'Taken' });
    expect(state.fieldErrors.value).toEqual({ email: 'Taken' });
    expect(state.errorMessage.value).toBeNull();
  });

  it('applies every field error when no field list is given, and reads names from a schema', () => {
    const all = vi.fn();
    useApiErrorState({ setErrors: all }).handleApiError(failure({ errors: { a: 'A', b: 'B' } }));
    expect(all).toHaveBeenCalledWith({ a: 'A', b: 'B' });
    const some = vi.fn();
    useApiErrorState({ setErrors: some, schema: { fields: { a: 1 } } }).handleApiError(
      failure({ errors: { a: 'A', b: 'B' } })
    );
    expect(some).toHaveBeenCalledWith({ a: 'A' });
  });

  it('falls back to a field for a message with no field, unless display says otherwise', () => {
    const setErrors = vi.fn();
    const state = useApiErrorState({ setErrors, fallbackField: 'password' });
    state.handleApiError(failure({ message: 'Invalid credentials' }, 401));
    expect(setErrors).toHaveBeenCalledWith({ password: 'Invalid credentials' });
    expect(state.errorMessage.value).toBeNull();
    state.handleApiError(failure({ message: 'Down' }, 500), { display: 'toast' });
    expect(toast).toHaveBeenCalledWith('Down');
  });

  it('errors on fields do not leak into the alert, and clearError removes them from the form', () => {
    const setErrors = vi.fn();
    const state = useApiErrorState({ setErrors });
    state.handleApiError(failure({ errors: { email: 'Taken' } }));
    state.clearError();
    expect(setErrors).toHaveBeenLastCalledWith({ email: undefined });
    expect(state.fieldErrors.value).toEqual({});
  });

  it('a new error replaces the previous message', () => {
    const state = useApiErrorState();
    state.handleApiError(failure({ message: 'First' }, 500));
    state.handleApiError(failure({ message: 'Second' }, 500));
    expect(state.errorMessage.value).toBe('Second');
  });

  it('ignores cancelled requests unless told not to', () => {
    const cancelled = Object.assign(new Error('cancelled'), {
      name: 'CanceledError',
      code: 'ERR_CANCELED',
    });
    const state = useApiErrorState();
    state.handleApiError(cancelled);
    expect(state.hasError.value).toBe(false);
    const loud = useApiErrorState({ ignoreCancelled: false });
    loud.handleApiError(cancelled);
    expect(loud.errorMessage.value).toBe('cancelled');
  });

  it('reports every shown message to onMessage', () => {
    const onMessage = vi.fn();
    const error = failure({ message: 'Hi' }, 500);
    useApiErrorState({ onMessage }).handleApiError(error);
    expect(onMessage).toHaveBeenCalledWith('Hi', error);
  });

  it('focuses the first invalid field after setting field errors', async () => {
    document.body.innerHTML = '<input aria-invalid="true" />';
    const input = document.querySelector('input')!;
    input.scrollIntoView = vi.fn();
    const state = useApiErrorState({ setErrors: vi.fn() });
    state.handleApiError(failure({ errors: { email: 'Taken' } }));
    await nextTick();
    expect(document.activeElement).toBe(input);
  });
});
