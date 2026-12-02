import { computed, type Ref } from 'vue';
import { isValidHexColor } from './constants';
import type { BaseInputColorProps } from './types';
import type { InputColorLabels } from './labels';

/** Derived state of the color field: validity, messages, normalized hex and layout classes. */
// eslint-disable-next-line max-lines-per-function
export function useColorField(
  props: BaseInputColorProps,
  modelValue: Ref<string | undefined>,
  text: Ref<InputColorLabels>
) {
  // Check if current text is a valid hex code
  const isValidHex = computed(() => {
    const val = (modelValue.value || '').trim();
    if (!val) return false;
    return isValidHexColor(val);
  });

  // Calculate invalid state
  const isColorInvalid = computed(() => {
    if (props.ariaInvalid !== undefined) {
      return props.ariaInvalid;
    }
    if (props.validate === false) {
      return false;
    }
    if (typeof props.validate === 'function') {
      const res = props.validate(modelValue.value || '');
      return typeof res === 'string' ? true : !res;
    }
    const val = (modelValue.value || '').trim();
    if (!val) {
      return props.required;
    }
    return !isValidHex.value;
  });

  // Error message computation
  const computedErrorMessage = computed(() => {
    if (props.errorMessage) return props.errorMessage;
    if (typeof props.validate === 'function') {
      const res = props.validate(modelValue.value || '');
      if (typeof res === 'string') return res;
    }
    const val = (modelValue.value || '').trim();
    if (!val && props.required) {
      return text.value.required;
    }
    if (val && !isValidHex.value) {
      return text.value.invalidHex;
    }
    return '';
  });

  const activeColor = computed<string>(() => {
    if (isValidHex.value && modelValue.value) {
      return modelValue.value;
    }
    return props.defaultValue || '#3b82f6';
  });

  const shouldShowInput = computed(() => {
    if (typeof props.showInput === 'boolean') return props.showInput;
    return props.variant === 'default';
  });

  const shapeClass = computed(() => {
    if (props.shape === 'circle' || props.variant === 'wheel') {
      return 'rounded-full';
    }
    return 'rounded-md';
  });

  // Ensure 6-digit hex for native input: e.g. #fff -> #ffffff
  const normalizedHex = computed(() => {
    const val = (modelValue.value || '').trim();
    if (!val) return '#000000';
    let hex = val.startsWith('#') ? val.slice(1) : val;
    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }
    if (/^[0-9A-Fa-f]{6}$/.test(hex)) {
      return `#${hex.toLowerCase()}`;
    }
    return '#000000';
  });

  // Convert hex to rgb string for preview
  const rgbDisplay = computed(() => {
    const hex = normalizedHex.value.slice(1);
    const r = parseInt(hex.slice(0, 2), 16) || 0;
    const g = parseInt(hex.slice(2, 4), 16) || 0;
    const b = parseInt(hex.slice(4, 6), 16) || 0;
    return `rgb(${r}, ${g}, ${b})`;
  });

  // Dynamic right padding depending on which icon buttons are rendered
  const rightPaddingClass = computed(() => {
    const hasRightDropper = props.showEyeDropper;
    const hasRightCopy = props.showCopy;

    if (hasRightDropper && hasRightCopy) return 'pe-20';
    if (hasRightDropper || hasRightCopy) return 'pe-11';
    return 'pe-3';
  });

  return {
    isValidHex,
    isColorInvalid,
    computedErrorMessage,
    activeColor,
    shouldShowInput,
    shapeClass,
    normalizedHex,
    rgbDisplay,
    rightPaddingClass,
  };
}
