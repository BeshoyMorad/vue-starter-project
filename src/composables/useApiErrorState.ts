import { computed, nextTick, ref, toValue, type MaybeRefOrGetter } from 'vue';
import { resolveApiError } from '@/utils/apiError';
import { error as errorToast } from '@/utils/toast';

/** Where a message that does not belong to a field is shown. */
export type ApiErrorDisplay = 'alert' | 'toast' | 'field';

export interface UseApiErrorStateOptions {
  /**
   * Puts errors on the form's fields: pass vee-validate's `setErrors`. Without it, field errors
   * are not handled and everything becomes a message.
   */
  setErrors?: (errors: Record<string, string | string[] | undefined>) => void;
  /**
   * The names of the fields the form shows (a list, a ref or a getter). Errors for other names
   * are dropped. Leave it out to apply every field error the backend sends.
   */
  fields?: MaybeRefOrGetter<string[]>;
  /** Same, taken from a Yup schema (`schema.fields`), when you do not want to list the names. */
  schema?: MaybeRefOrGetter<{ fields: object }>;
  /**
   * The field that receives a message with no field of its own ("Invalid email or password").
   * Setting it makes `display` default to `'field'`.
   */
  fallbackField?: string;
  /** Where a message with no field goes. Default: `'field'` with a `fallbackField`, else `'alert'`. */
  display?: ApiErrorDisplay;
  /** Used when the error has no message at all. */
  fallbackMessage?: string;
  /** Messages by HTTP status, used when the backend sent none: `{ 403: 'You cannot do this' }`. */
  statusMessages?: Record<number, string>;
  /** Scroll to and focus the first invalid field after field errors are set. Default `true`. */
  focus?: boolean;
  /** Called with the errors that were put on fields. */
  onFieldErrors?: (fieldErrors: Record<string, string>) => void;
  /** Called with the message and the error whenever a message is shown (alert, toast or field). */
  onMessage?: (message: string, error: unknown) => void;
  /** Cancelled requests (aborted fetches) are ignored. Set `false` to handle them like any error. */
  ignoreCancelled?: boolean;
}

/** What `handleApiError` accepts besides the error: a fallback message, or per-call overrides. */
export type HandleApiErrorOverrides =
  string | Pick<UseApiErrorStateOptions, 'display' | 'fallbackField' | 'fallbackMessage' | 'focus'>;

function formFields(options: UseApiErrorStateOptions): string[] | undefined {
  if (options.fields) return toValue(options.fields);
  if (options.schema) return Object.keys(toValue(options.schema).fields);
  return undefined;
}

function focusFirstInvalidField() {
  void nextTick(() => {
    const el = document.querySelector<HTMLElement>('[aria-invalid="true"]');
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el?.focus({ preventScroll: true });
  });
}

/**
 * One place to deal with a failed request, for the three ways an app shows it: a message in an
 * alert (`errorMessage`), a toast, or errors on the form's fields. Give it the error and it
 * picks the right one:
 *
 * 1. a cancelled request is ignored;
 * 2. errors the backend sent for fields the form shows go on those fields;
 * 3. anything else is a message, shown where `display` says (alert, toast, or `fallbackField`).
 *
 * Returns `errorMessage` (for an alert, or `null`), `fieldErrors` (what it put on fields), `status`
 * (of the last error), `hasError`, `clearError` (also removes the field errors it set) and `handleApiError`.
 *
 * ```ts
 * const { errorMessage, handleApiError, clearError } = useApiErrorState({ setErrors, fallbackField: 'email' });
 * mutation.mutate(values, { onError: handleApiError });
 * ```
 */
// eslint-disable-next-line max-lines-per-function
export function useApiErrorState(options: UseApiErrorStateOptions = {}) {
  const errorMessage = ref<string | null>(null);
  const fieldErrors = ref<Record<string, string>>({});
  const status = ref<number | undefined>();

  const hasError = computed(
    () => errorMessage.value !== null || Object.keys(fieldErrors.value).length > 0
  );

  /** Forgets the message and removes the field errors this composable put on the form. */
  const clearError = () => {
    errorMessage.value = null;
    status.value = undefined;
    const names = Object.keys(fieldErrors.value);
    fieldErrors.value = {};
    if (names.length > 0) options.setErrors?.(Object.fromEntries(names.map((n) => [n, undefined])));
  };

  const putOnFields = (errors: Record<string, string>, focus: boolean) => {
    fieldErrors.value = errors;
    options.setErrors?.(errors);
    options.onFieldErrors?.(errors);
    if (focus) focusFirstInvalidField();
  };

  const handleApiError = (err: unknown, overrides: HandleApiErrorOverrides = {}): void => {
    const call = typeof overrides === 'string' ? { fallbackMessage: overrides } : overrides;
    const fallbackField = call.fallbackField ?? options.fallbackField;
    const focus = call.focus ?? options.focus ?? true;

    clearError();

    const resolution = resolveApiError(err, {
      fields: options.setErrors ? formFields(options) : undefined,
      fallbackMessage: call.fallbackMessage ?? options.fallbackMessage,
      statusMessages: options.statusMessages,
    });

    if (resolution.cancelled && options.ignoreCancelled !== false) return;
    status.value = resolution.status;

    if (options.setErrors && resolution.fieldErrors) {
      putOnFields(resolution.fieldErrors, focus);
      return;
    }

    const display = call.display ?? options.display ?? (fallbackField ? 'field' : 'alert');
    options.onMessage?.(resolution.message, err);

    if (display === 'field' && options.setErrors && fallbackField) {
      putOnFields({ [fallbackField]: resolution.message }, focus);
    } else if (display === 'toast') {
      errorToast(resolution.message);
    } else {
      errorMessage.value = resolution.message;
    }
  };

  return {
    errorMessage,
    fieldErrors,
    status,
    hasError,
    clearError,
    handleApiError,
  };
}
