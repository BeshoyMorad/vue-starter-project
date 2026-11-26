import type { HTMLAttributes } from 'vue';
import type { BaseFormFieldProps, FormFieldValidationProps } from '@/components/form/types';
import type { FileUploadLabels } from '@/components/form/file-upload/labels';

export interface BaseTextareaProps extends BaseFormFieldProps {
  modelValue?: string | number;
  defaultValue?: string | number;
}

export type TextareaProps = BaseTextareaProps & FormFieldValidationProps;

export interface TextAreaWithMediaProps extends BaseFormFieldProps {
  textAreaName: string;
  mediaName: string;
  placeholder?: string;
  submitLabel?: string;
  containerClass?: HTMLAttributes['class'];
  loading?: boolean;
  disabled?: boolean;
  bordered?: boolean;
  hideAttachmentButton?: boolean;
  hideSaveButton?: boolean;
  /** UI text for attachments; defaults are English. */
  labels?: Partial<FileUploadLabels>;
}
