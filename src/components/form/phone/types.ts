import type { CountryCode } from 'libphonenumber-js';
import type { BaseFormFieldProps, FormFieldValidationProps } from '@/components/form/types';
import type { PhoneInputLabels } from './labels';

export interface BasePhoneInputProps extends BaseFormFieldProps {
  modelValue?: string;
  defaultCountry?: CountryCode;
  placeholder?: string;
  disabled?: boolean;
  showClear?: boolean;
  /** UI text; defaults are English. */
  labels?: Partial<PhoneInputLabels>;
}

export type PhoneInputProps = BasePhoneInputProps & FormFieldValidationProps;
