import { createYupTranslator, defaultYupMessages } from './messages';
export interface YupMessageParams {
  path?: string;
  label?: string;
  type?: string;
  values?: unknown;
  min?: unknown;
  max?: unknown;
  less?: unknown;
  more?: unknown;
  length?: unknown;
  regex?: unknown;
  unknown?: unknown;
  properties?: unknown;
  precision?: unknown;
  value?: unknown;
}

export function yupFieldPath(params: YupMessageParams): string {
  return params.label || params.path || '';
}

export function yupParamText(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (Array.isArray(value)) return value.map((item) => String(item)).join(', ');
  if (value instanceof RegExp) return value.toString();
  if (value == null) return '';
  return String(value);
}

/** Looks a message up by key. This is the only thing the yup helpers need from an i18n library. */
export type YupTranslate = (key: string, values?: Record<string, unknown>) => string;

let translate: YupTranslate | null = null;
let english: YupTranslate | null = null;

/** Registers the translator for the yup messages and helpers. Called by `setupYupLocale`. */
export function setYupTranslator(next: YupTranslate): void {
  translate = next;
}

/** Looks a message up. Before `setupYupLocale` runs, the helpers still answer in English. */
export function yupT(key: string, values?: Record<string, unknown>): string {
  if (translate) return translate(key, values);
  english ??= createYupTranslator(defaultYupMessages);
  return english(key, values);
}
