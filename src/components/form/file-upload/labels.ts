import type { FileValidationMessages } from '@/components/form/shared/fileValidation';
import { defaultFileValidationMessages } from '@/components/form/shared/fileValidation';

export interface FileUploadLabels extends FileValidationMessages {
  remove: string;
  preview: string;
  /** The icon-only attach button (TextAreaWithMedia). */
  attach: string;
  /** Shown for a file that has no name. */
  fallbackName: string;
  /** `{max}` is the file limit. */
  maxFiles: string;
  /** `{count}` is the number of free slots. */
  remainingSlots: string;
  /** `{type}` is one file extension. */
  allowedType: string;
  /** `{others}` is the comma-separated list and `{last}` the final extension. */
  allowedTypes: string;
  /** `{max}` is the size limit in MB. */
  maxSizePerFile: string;
  /** Shown over a field while files are dragged onto it. */
  dropHere: string;
  /** Shown when the dragged files are of a type the field does not take. */
  dropRejected: string;
}

export const defaultFileUploadLabels: FileUploadLabels = {
  ...defaultFileValidationMessages,
  remove: 'Remove file',
  preview: 'File preview',
  attach: 'Attach files',
  fallbackName: 'File',
  maxFiles: 'You can only upload up to {max} files.',
  remainingSlots: 'Only {count} more file(s) can be added.',
  allowedType: 'Allowed file type: {type}.',
  allowedTypes: 'Allowed file types: {others}, and {last}.',
  maxSizePerFile: 'Max {max}MB per file.',
  dropHere: 'Drop files to upload',
  dropRejected: 'This file type is not allowed',
};
