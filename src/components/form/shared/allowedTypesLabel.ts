import { MIME_TO_EXTENSION } from './fileTypes';
import { fillLabel } from '@/utils/labels';

interface AllowedTypesLabels {
  /** `{type}` is the file extension. */
  allowedType: string;
  /** `{others}` is the comma-separated list and `{last}` the final extension. */
  allowedTypes: string;
}

/** "Allowed file types: png, jpg, and webp." for the given MIME types; empty without types. */
export function allowedTypesLabel(types: readonly string[], labels: AllowedTypesLabels): string {
  const extensions = types.map((t) => MIME_TO_EXTENSION[t] || t.split('/')[1] || t);
  const last = extensions[extensions.length - 1];
  if (last === undefined) return '';
  if (extensions.length === 1) return fillLabel(labels.allowedType, { type: last });
  return fillLabel(labels.allowedTypes, { others: extensions.slice(0, -1).join(', '), last });
}
