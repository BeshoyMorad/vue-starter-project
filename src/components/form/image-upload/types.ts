import type { MediaValue } from '@/types/media';
import type { BaseFormFieldProps, FormFieldValidationProps } from '@/components/form/types';
import type { ImageUploadLabels } from './labels';

export type ImageUploadSizePreset = 'logo' | 'smallLogo' | 'avatar' | 'default';

export interface BaseImageUploadProps extends BaseFormFieldProps {
  modelValue?: MediaValue | null;
  disabled?: boolean;
  placeholder?: string;
  sizePreset?: ImageUploadSizePreset;
  ariaInvalid?: boolean;
  allowedTypes?: string[];
  crop?: boolean;
  cropAspectRatio?: number;
  maxSizeMb?: number;
  /** UI text; defaults are English. */
  labels?: Partial<ImageUploadLabels>;
}

export type ImageUploadProps = Omit<BaseImageUploadProps, 'ariaInvalid'> & FormFieldValidationProps;
