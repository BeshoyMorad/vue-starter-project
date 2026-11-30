import type { HTMLAttributes } from 'vue';

// ── Shared Base Types ────────────────────────────────────────────────────────

export interface BaseFormFieldProps {
  testId: string;
}

export interface FormFieldValidationProps {
  name?: string;
  label?: string;
  description?: string;
  /** Adds an asterisk to the label. The schema validates; this only shows it. */
  required?: boolean;
  containerClass?: HTMLAttributes['class'];
}

export type FormFieldProps = BaseFormFieldProps & FormFieldValidationProps;

export type FormFieldSize = 'small' | 'default' | 'large';
export type FormFieldShape = 'circle' | 'square';
export type FormFieldLayout = 'vertical' | 'horizontal';
export type FormFieldIconPosition = 'left' | 'right';

export interface FormFieldIconProps {
  icon?: string;
  iconPosition?: FormFieldIconPosition;
  loading?: boolean;
}

export interface FormFieldOption {
  value: string;
  label: string;
  disabled?: boolean;
}
