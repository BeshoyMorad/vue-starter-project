import { fillLabel } from '@/utils/labels';

export const INVALID_FILE_NAME_PATTERN = /[%<>:"'|?*\\/#&+]/;

/** Validation messages. `{name}` is the file name and `{max}` the size limit in MB. */
export interface FileValidationMessages {
  invalidName: string;
  tooLarge: string;
  invalidType: string;
}

export const defaultFileValidationMessages: FileValidationMessages = {
  invalidName:
    'File name contains invalid characters. Avoid characters like %, <, >, :, ", |, ?, *, \\, /, #, &, +.',
  tooLarge: 'File "{name}" exceeds the {max}MB limit.',
  invalidType: 'File "{name}" has an invalid file type.',
};

interface FileValidationOptions {
  maxSizeMb: number;
  allowedTypes: readonly string[];
  messages?: FileValidationMessages;
}

/** Shared by every upload field. Returns an error message, or `null` when the file is valid. */
export function validateFile(
  file: File,
  { maxSizeMb, allowedTypes, messages = defaultFileValidationMessages }: FileValidationOptions
) {
  if (INVALID_FILE_NAME_PATTERN.test(file.name)) {
    return messages.invalidName;
  }

  if (file.size > maxSizeMb * 1024 * 1024) {
    return fillLabel(messages.tooLarge, { name: file.name, max: maxSizeMb });
  }

  if (!allowedTypes.includes(file.type)) {
    return fillLabel(messages.invalidType, { name: file.name });
  }

  return null;
}
