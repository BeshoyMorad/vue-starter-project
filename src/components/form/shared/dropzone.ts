import { fillLabel } from '@/utils/labels';
import { validateFile, type FileValidationMessages } from './fileValidation';

// The parts of a dropzone that do not depend on a framework: whether a dragged file looks
// acceptable, and what to do with a batch of files. `useDropzone` (Vue) and the hook of the same
// name (React) wrap them in state.

/** Whether the drag carries files (and not text or a link). */
export const dragHasFiles = (event: Pick<DragEvent, 'dataTransfer'>): boolean =>
  Array.from(event.dataTransfer?.types ?? []).includes('Files');

/**
 * Whether the files being dragged look acceptable. Browsers only tell the mime type before the drop
 * (and sometimes not even that), so an unknown type passes here and is checked again on drop.
 */
export function dragLooksAcceptable(
  items: ArrayLike<Pick<DataTransferItem, 'kind' | 'type'>> | undefined,
  allowedTypes: readonly string[] | undefined
): boolean {
  if (!items || !allowedTypes?.length) return true;
  return Array.from(items)
    .filter((item) => item.kind === 'file' && item.type)
    .every((item) => allowedTypes.includes(item.type));
}

export interface IntakeMessages extends FileValidationMessages {
  /** `{max}` is the file limit. */
  maxFiles?: string;
  /** `{count}` is the number of free slots. */
  remainingSlots?: string;
}

export interface IntakeOptions {
  maxSizeMb: number;
  allowedTypes: readonly string[];
  messages?: IntakeMessages;
  /** How many files the field holds already. */
  existing?: number;
  /** The most the field may hold. Without it any number is taken. */
  maxFiles?: number;
}

export interface IntakeResult {
  accepted: File[];
  /** One message per problem, in the order they were found. Show them (a toast each). */
  errors: string[];
}

/**
 * Sorts files that were picked or dropped into the ones the field takes and the reasons for the
 * others: the free slots first, then the type, size and name of each file.
 */
export function intakeFiles(files: File[], options: IntakeOptions): IntakeResult {
  const { maxSizeMb, allowedTypes, messages, existing = 0, maxFiles } = options;
  const errors: string[] = [];
  const free = maxFiles ? maxFiles - existing : files.length;

  if (free <= 0) {
    if (messages?.maxFiles) errors.push(fillLabel(messages.maxFiles, { max: maxFiles ?? 0 }));
    return { accepted: [], errors };
  }

  const candidates = files.slice(0, free);
  if (files.length > candidates.length && messages?.remainingSlots) {
    errors.push(fillLabel(messages.remainingSlots, { count: free }));
  }

  const accepted: File[] = [];
  for (const file of candidates) {
    const problem = validateFile(file, { maxSizeMb, allowedTypes, messages });
    if (problem) errors.push(problem);
    else accepted.push(file);
  }
  return { accepted, errors };
}
