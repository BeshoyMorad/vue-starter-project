import { computed, toRef, type ComputedRef, type Ref } from 'vue';
import { useVModel } from '@vueuse/core';
import { useField } from 'vee-validate';

interface ModelProps {
  name?: string;
  modelValue?: unknown;
  defaultValue?: unknown;
}

export interface FieldModel<T> {
  /** The one value the control reads and writes. */
  value: Ref<T>;
  /** The validation error, when the field is bound to a form by `name`. */
  error: Readonly<Ref<string | undefined>>;
  /** Spread on the control: the field name and the blur handler that marks it touched. */
  bindings: ComputedRef<{ name?: string; onBlur?: (event?: Event) => void }>;
}

/**
 * The value of a form field, wherever it comes from. Every `Field.*` wrapper uses it.
 *
 * - With `name`, the field registers in the surrounding `useForm`: the form owns the value,
 *   validates it and shows its error. A `v-model` on the same field stays in sync with it.
 * - Without `name`, it is a plain `v-model` (search boxes, filters).
 *
 * `empty` is the value an untouched field holds (`false` for a checkbox, `[]` for a list), so the
 * form submits what the user sees instead of `undefined`.
 */
export function useFieldModel<P extends ModelProps>(
  props: P,
  emit: (event: 'update:modelValue', value: NonNullable<P['modelValue']>) => void,
  empty?: P['modelValue']
): FieldModel<P['modelValue']> {
  const start = (props.modelValue ?? props.defaultValue ?? empty) as P['modelValue'];

  if (!props.name) {
    const value = useVModel(props, 'modelValue', emit, { passive: true, defaultValue: start });
    return {
      value: value as Ref<P['modelValue']>,
      error: computed(() => undefined),
      bindings: computed(() => ({})),
    };
  }

  // `syncVModel` makes vee-validate emit `update:modelValue` and follow the parent's `v-model`.
  const field = useField<P['modelValue']>(toRef(props, 'name') as Ref<string>, undefined, {
    syncVModel: true,
  });
  // The form's own initial value wins; the field's start value only fills an empty slot.
  if (field.value.value === undefined && start !== undefined) field.resetField({ value: start });

  return {
    value: field.value,
    error: field.errorMessage,
    bindings: computed(() => ({ name: props.name, onBlur: field.handleBlur })),
  };
}
