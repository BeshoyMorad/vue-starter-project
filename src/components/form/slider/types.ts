import type { HTMLAttributes } from 'vue';
import type {
  BaseFormFieldProps,
  FormFieldSize,
  FormFieldValidationProps,
} from '@/components/form/types';
import type { SliderMark } from '@/components/ui/slider';

export interface SliderLabels {
  /** Name of the only thumb of a single slider. Defaults to the field label. */
  value?: string;
  /** Names of the two thumbs of a range. */
  from?: string;
  to?: string;
}

export interface BaseSliderProps extends BaseFormFieldProps {
  /** A number, or `[from, to]` for a range. The shape of the value decides the number of thumbs. */
  modelValue?: number | number[];
  defaultValue?: number | number[];
  /** Two thumbs even when the value is not set yet. */
  range?: boolean;
  min?: number;
  max?: number;
  step?: number;
  /** Closest two thumbs of a range may get, in steps. */
  minStepsBetweenThumbs?: number;
  orientation?: 'horizontal' | 'vertical';
  /** Fills the track from the end instead of the start. */
  inverted?: boolean;
  dir?: 'ltr' | 'rtl';
  size?: FormFieldSize;
  disabled?: boolean;
  /** Shows the value and does not let it change; unlike `disabled` it is not dimmed. */
  readonly?: boolean;
  /** Ticks. `true` marks every step (up to 20); a list of numbers or `{ value, label }`. */
  marks?: boolean | (number | { value: number; label?: string })[];
  /** Shows the current value above the slider. */
  showValue?: boolean;
  /** Text for a value, used by the value label and by screen readers: `(v) => `${v}%``. */
  formatValue?: (value: number) => string;
  labels?: SliderLabels;
  class?: HTMLAttributes['class'];
  id?: string;
}

export type SliderProps = BaseSliderProps & FormFieldValidationProps;
export type { FormFieldSize };
export type { SliderMark };
