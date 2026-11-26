import en from '@/locales/en/yup.json';
import type { YupTranslate } from './translate';

/** Nested messages: `yup.mixed.required` is `defaultYupMessages.mixed.required`. */
export interface YupMessages {
  [key: string]: string | YupMessages;
}

// English defaults, so a project without an i18n library gets readable validation messages. They are
// the English catalog itself (one source, nothing to keep in sync). `{path}` placeholders are filled
// by `createYupTranslator`. Pass your own translator to `setupYupLocale` for other languages.
export const defaultYupMessages: YupMessages = en;

/** A translator over a messages object. Unknown keys come back as the key itself. */
export function createYupTranslator(messages: YupMessages): YupTranslate {
  return (key, values) => {
    const node = key
      .replace(/^yup\./, '')
      .split('.')
      .reduce<string | YupMessages | undefined>(
        (current, part) => (typeof current === 'object' ? current[part] : undefined),
        messages
      );
    if (typeof node !== 'string') return key;
    return node.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in (values ?? {}) ? String(values?.[name] ?? '') : match
    );
  };
}
