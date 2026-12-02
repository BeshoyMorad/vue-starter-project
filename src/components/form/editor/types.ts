import type { HTMLAttributes } from 'vue';
import type { BaseFormFieldProps, FormFieldValidationProps } from '@/components/form/types';
import type { EditorToolbarLabels } from './labels';

export interface BaseEditorProps extends BaseFormFieldProps {
  modelValue?: string;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  readonly?: boolean;
  minHeight?: string;
  maxHeight?: string;
  class?: HTMLAttributes['class'];
  invalid?: boolean;
  /** Toolbar tooltip and link-popover text; defaults are English. */
  toolbarLabels?: Partial<EditorToolbarLabels>;
}

export type EditorProps = Omit<BaseEditorProps, 'invalid'> & FormFieldValidationProps;
