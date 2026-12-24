import type { YupTranslate } from './translate';

/** Nested messages: `yup.mixed.required` is `defaultYupMessages.mixed.required`. */
export interface YupMessages {
  [key: string]: string | YupMessages;
}

// English defaults, so a project without an i18n library gets readable validation messages.
// `{path}` placeholders are filled by `createYupTranslator`. Pass your own translator to
// `setupYupLocale` for other languages; with vue-i18n, copy this object to `locales/en/yup.json`
// and translate it (the starter has a spec that keeps the two equal).
export const defaultYupMessages = {
  mixed: {
    default: '{path} is invalid',
    required: '{path} is required',
    defined: '{path} must be defined',
    notNull: '{path} cannot be null',
    oneOf: '{path} must be one of the following values: {values}',
    notOneOf: '{path} must not be one of the following values: {values}',
    notType: '{path} must be a {type}',
  },
  string: {
    length: '{path} must be exactly {length} characters',
    min: '{path} must be at least {min} characters',
    max: '{path} must be at most {max} characters',
    matches: '{path} must match the required format',
    email: '{path} must be a valid email',
    url: '{path} must be a valid URL',
    uuid: '{path} must be a valid UUID',
    datetime: '{path} must be a valid date and time',
    datetime_offset: '{path} must include a valid timezone offset',
    datetime_precision: '{path} must have a time precision of {precision}',
    trim: '{path} must not have leading or trailing spaces',
    lowercase: '{path} must be lowercase',
    uppercase: '{path} must be uppercase',
  },
  number: {
    min: '{path} must be greater than or equal to {min}',
    max: '{path} must be less than or equal to {max}',
    lessThan: '{path} must be less than {less}',
    moreThan: '{path} must be greater than {more}',
    positive: '{path} must be a positive number',
    negative: '{path} must be a negative number',
    integer: '{path} must be an integer',
  },
  date: {
    min: '{path} must be after {min}',
    max: '{path} must be before {max}',
  },
  boolean: {
    isValue: '{path} must be {value}',
  },
  object: {
    noUnknown: '{path} has unknown fields: {unknown}',
    exact: '{path} must only contain: {properties}',
  },
  array: {
    length: '{path} must have {length} items',
    min: '{path} must have at least {min} items',
    max: '{path} must have at most {max} items',
  },
  tuple: {
    notType: '{path} must match the expected type',
  },
  methods: {
    phone: '{path} must be a valid phone number',
    password:
      '{path} must be at least {min} characters with an uppercase letter, a lowercase letter, a number and a symbol',
    passwordMatch: '{path} must match the password',
    otp: '{path} must be {length} digits',
    decimals: '{path} can have at most {decimals} decimal places',
    future: '{path} must be in the future',
    past: '{path} must be in the past',
    accepted: '{path} must be accepted',
    color: '{path} must be a color like #1A2B3C',
    media: '{path} is invalid',
    step: '{path} must be a multiple of {step}',
    range: '{path} must be a range with the start before the end',
    rangeGap: '{path} must span at least {gap}',
  },
} satisfies YupMessages;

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
