import type { HTMLAttributes } from 'vue';
import type {
  BaseFormFieldProps,
  FormFieldSize,
  FormFieldValidationProps,
} from '@/components/form/types';
import type { EmojiPickerLabels } from './labels';
import type { SkinTone } from './emojiData';

export type { EmojiSelection, SkinTone } from './emojiData';

/** The emoji list and the grid, shared by the panel and the field. */
export interface EmojiPickerPanelProps {
  /** The chosen emoji, marked in the grid. */
  modelValue?: string | null;
  /** Language of the emoji names and search (`en`, `es`, `fr`, `ja`...). Unknown ones use `en`. */
  locale?: string;
  /** Emojis per row. */
  columns?: number;
  /** The skin tone of people and hands (0 is the default yellow). */
  skinTone?: SkinTone;
  /** Hides the skin tone buttons. */
  hideSkinTones?: boolean;
  /** Keeps the emojis chosen last in `localStorage`. Turn off for a picker that must not remember. */
  recent?: boolean;
  /** Where the recent emojis are kept, for pickers that should not share a list. */
  recentKey?: string;
  /** Emojis that are not offered. */
  exclude?: string[];
  labels?: Partial<EmojiPickerLabels>;
  testId?: string;
  class?: HTMLAttributes['class'];
}

export interface BaseEmojiPickerProps
  extends BaseFormFieldProps, Omit<EmojiPickerPanelProps, 'testId' | 'modelValue' | 'class'> {
  /** The chosen emoji, or an empty string for none. */
  modelValue?: string | null;
  defaultValue?: string | null;
  placeholder?: string;
  /** Shows a button that clears the emoji. */
  clearable?: boolean;
  disabled?: boolean;
  /** Shows the emoji and does not let it change. */
  readonly?: boolean;
  size?: FormFieldSize;
  /** Closes the panel after a choice. Default `true`. */
  closeOnSelect?: boolean;
  class?: HTMLAttributes['class'];
  id?: string;
}

export type EmojiPickerProps = BaseEmojiPickerProps & FormFieldValidationProps;
