import type { FileValidationMessages } from '@/components/form/shared/fileValidation';
import { defaultFileValidationMessages } from '@/components/form/shared/fileValidation';

export interface ImageUploadLabels extends FileValidationMessages {
  change: string;
  remove: string;
  preview: string;
  upload: string;
  cropTitle: string;
  cropCancel: string;
  cropApply: string;
  allowedType: string;
  allowedTypes: string;
  /** `{max}` is the size limit in MB. */
  maxSize: string;
  /** Shown over the field while a file is dragged onto it. */
  dropHere: string;
  /** Shown when the dragged file is of a type the field does not take. */
  dropRejected: string;
}

export const defaultImageUploadLabels: ImageUploadLabels = {
  ...defaultFileValidationMessages,
  change: 'Change',
  remove: 'Remove image',
  preview: 'Upload preview',
  upload: 'Upload Photo',
  cropTitle: 'Crop Image',
  cropCancel: 'Cancel',
  cropApply: 'Apply Crop',
  allowedType: 'Allowed file type: {type}.',
  allowedTypes: 'Allowed file types: {others}, and {last}.',
  maxSize: 'Max {max}MB.',
  dropHere: 'Drop the image here',
  dropRejected: 'This file type is not allowed',
};
