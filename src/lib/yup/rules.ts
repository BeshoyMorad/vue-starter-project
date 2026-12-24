import parsePhoneNumberFromString from 'libphonenumber-js';
import * as yup from 'yup';
import { yupFieldPath, yupT, type YupMessageParams } from './translate';

// Ready-made yup rules for the fields most forms have. Every rule takes the same options:
//
//   rules.email()                                   required, message says "email is required"
//   rules.email({ label: t('fields.email') })       messages use the translated field name
//   rules.phone({ required: false })                may be empty; checked only when filled
//   rules.password({ message: t('my.message') })    your own text for the rule's own check
//
// Messages come from the `yup` locale namespace (`setupI18n` translates them). Combine a rule with
// anything yup offers: `rules.text({ max: 50 }).matches(/^[a-z]+$/)`.

export interface RuleOptions {
  /** Default `true`. With `false` the field may be empty, and its checks run only when it is filled. */
  required?: boolean;
  /** The field name shown in the messages (translated). Without it the schema key is used. */
  label?: string;
  /** Replaces the message of the rule's own check (format, strength, match, ...). */
  message?: string;
}

/** A message of the rules, looked up when validation runs so it follows the language. */
const ownMessage =
  (key: string, options: RuleOptions, values: Record<string, unknown> = {}) =>
  (params: YupMessageParams) =>
    options.message ?? yupT(`yup.methods.${key}`, { ...values, path: yupFieldPath(params) });

/** Applies `label` and `required` the same way for every rule. */
function finish<TSchema extends yup.Schema>(schema: TSchema, options: RuleOptions): TSchema {
  const labelled = options.label ? schema.label(options.label) : schema;
  // `required` and `optional` keep the schema's own type at runtime; the cast restores the
  // generic, which yup's method signatures widen.
  return (options.required === false
    ? labelled.optional().nullable()
    : labelled.required()) as unknown as TSchema;
}

const isEmpty = (value: unknown) => value === undefined || value === null || value === '';

/** Whether `value` sits on the grid of `step` that starts at `min` (decimals included). */
const onStep = (value: number, min: number, step: number) => {
  const steps = (value - min) / step;
  return Math.abs(steps - Math.round(steps)) < 1e-9;
};

const PASSWORD_STRENGTH = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/;
const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

interface MediaState {
  file?: unknown;
  mediaId?: unknown;
  initialUrl?: unknown;
  wasRemoved?: boolean;
}

/**
 * A media field holds a file, an uploaded id, or a server url that was not removed. A list (a
 * multi-file field) has media when any of its items does.
 */
const hasMedia = (value: unknown): boolean => {
  if (Array.isArray(value)) return value.some(hasMedia);
  if (!value || typeof value !== 'object') return false;
  const media: MediaState = value;
  return Boolean(media.file || media.mediaId || (media.initialUrl && !media.wasRemoved));
};

export const rules = {
  /** Free text, trimmed, with optional length limits. */
  text(options: RuleOptions & { min?: number; max?: number } = {}) {
    let schema = yup.string().trim();
    if (options.min !== undefined) schema = schema.min(options.min);
    if (options.max !== undefined) schema = schema.max(options.max);
    return finish(schema, options);
  },

  email(options: RuleOptions = {}) {
    return finish(yup.string().trim().email(), options);
  },

  /** An absolute http(s) url. */
  url(options: RuleOptions = {}) {
    return finish(yup.string().trim().url(), options);
  },

  /** A full international number (`+201001234567`), as `Field.Phone` produces. */
  phone(options: RuleOptions = {}) {
    const schema = yup.string().test('phone', ownMessage('phone', options), (value) => {
      if (isEmpty(value)) return true;
      return parsePhoneNumberFromString(String(value))?.isValid() ?? false;
    });
    return finish(schema, options);
  },

  /** At least `min` characters (default 8) with upper and lower case, a digit and a symbol. */
  password(options: RuleOptions & { min?: number } = {}) {
    const min = options.min ?? 8;
    const schema = yup
      .string()
      .test('password', ownMessage('password', options, { min }), (value) => {
        if (isEmpty(value)) return true;
        const text = String(value);
        return text.length >= min && PASSWORD_STRENGTH.test(text);
      });
    return finish(schema, options);
  },

  /** Must equal another field of the same form (default `password`). */
  confirmPassword(options: RuleOptions & { field?: string } = {}) {
    const schema = yup
      .string()
      .oneOf([yup.ref(options.field ?? 'password')], ownMessage('passwordMatch', options));
    return finish(schema, options);
  },

  /** A code of `length` digits (default 6), as `Field.Otp` produces. */
  otp(options: RuleOptions & { length?: number } = {}) {
    const length = options.length ?? 6;
    const schema = yup
      .string()
      .matches(new RegExp(`^\\d{${length}}$`), { message: ownMessage('otp', options, { length }) });
    return finish(schema, options);
  },

  number(options: RuleOptions & { min?: number; max?: number; integer?: boolean } = {}) {
    let schema = yup.number();
    if (options.integer) schema = schema.integer();
    if (options.min !== undefined) schema = schema.min(options.min);
    if (options.max !== undefined) schema = schema.max(options.max);
    return finish(schema, options);
  },

  /**
   * A `Field.Slider` with one thumb. `min` and `max` default to the slider's 0 to 100; `step` is
   * counted from `min`.
   */
  slider(options: RuleOptions & { min?: number; max?: number; step?: number } = {}) {
    const { min = 0, max = 100, step } = options;
    let schema = yup.number().min(min).max(max);
    if (step) {
      schema = schema.test('step', ownMessage('step', options, { step }), (value) =>
        isEmpty(value) ? true : onStep(Number(value), min, step)
      );
    }
    return finish(schema, options);
  },

  /**
   * A `Field.Slider` with two thumbs: `[from, to]`. Both inside `min` and `max`, the start not after
   * the end, at least `minGap` apart, and on the `step` grid.
   */
  range(
    options: RuleOptions & { min?: number; max?: number; step?: number; minGap?: number } = {}
  ) {
    const { min = 0, max = 100, step, minGap = 0 } = options;
    const schema = yup
      .array()
      .of(yup.number().min(min).max(max).required())
      .test('range', ownMessage('range', options), (value) =>
        !value?.length ? true : value.length === 2 && Number(value[0]) <= Number(value[1])
      )
      .test('rangeGap', ownMessage('rangeGap', options, { gap: minGap }), (value) =>
        !minGap || value?.length !== 2 ? true : Number(value[1]) - Number(value[0]) >= minGap
      )
      .test('step', ownMessage('step', options, { step }), (value) =>
        !step || !value ? true : value.every((entry) => onStep(Number(entry), min, step))
      );
    return finish(schema, options);
  },

  /** Zero or more. */
  positiveNumber(options: RuleOptions & { integer?: boolean } = {}) {
    return rules.number({ ...options, min: 0 });
  },

  /** 0 to 100. */
  percentage(options: RuleOptions = {}) {
    return rules.number({ ...options, min: 0, max: 100 });
  },

  /** A non-negative amount with at most `decimals` decimal places (default 2). */
  price(options: RuleOptions & { decimals?: number; max?: number } = {}) {
    const decimals = options.decimals ?? 2;
    let schema = yup.number().min(0);
    if (options.max !== undefined) schema = schema.max(options.max);
    schema = schema.test('decimals', ownMessage('decimals', options, { decimals }), (value) => {
      if (value === undefined || value === null) return true;
      const [, fraction = ''] = String(value).split('.');
      return fraction.length <= decimals;
    });
    return finish(schema, options);
  },

  /** A date, optionally within `min` / `max`, or only in the future or the past (compared to now). */
  date(options: RuleOptions & { min?: Date; max?: Date; future?: boolean; past?: boolean } = {}) {
    let schema = yup.date();
    if (options.min) schema = schema.min(options.min);
    if (options.max) schema = schema.max(options.max);
    if (options.future) {
      schema = schema.test('future', ownMessage('future', options), (value) =>
        value ? value.getTime() > Date.now() : true
      );
    }
    if (options.past) {
      schema = schema.test('past', ownMessage('past', options), (value) =>
        value ? value.getTime() < Date.now() : true
      );
    }
    return finish(schema, options);
  },

  /** A checkbox that must be ticked (terms, consent). */
  accepted(options: Omit<RuleOptions, 'required'> = {}) {
    const schema = yup.boolean().oneOf([true], ownMessage('accepted', options));
    return finish(schema, options);
  },

  /** One of the given values (a select or radio group). */
  oneOf<TValue extends string | number>(values: readonly TValue[], options: RuleOptions = {}) {
    return finish(yup.mixed<TValue>().oneOf([...values]), options);
  },

  /** A list (checkbox group, tags, multi-select), with optional size limits. */
  list(options: RuleOptions & { min?: number; max?: number } = {}) {
    let schema = yup.array();
    // A required list needs at least one item unless `min` says otherwise.
    const min = options.min ?? (options.required === false ? undefined : 1);
    if (min !== undefined) schema = schema.min(min);
    if (options.max !== undefined) schema = schema.max(options.max);
    return finish(schema, options);
  },

  /** A hex color (`#1A2B3C`), as `Field.Color` produces. */
  color(options: RuleOptions = {}) {
    const schema = yup.string().matches(HEX_COLOR, { message: ownMessage('color', options) });
    return finish(schema, options);
  },

  /** A `Field.ImageUpload` value or a `Field.FileUpload` list. Required means a file is there. */
  media(options: RuleOptions = {}) {
    // An empty media field holds `null`; the checks below decide, not yup's "cannot be null".
    const schema = yup
      .mixed()
      .nullable()
      .test(
        'media',
        ownMessage('media', options),
        (value) => isEmpty(value) || typeof value === 'object'
      );
    if (options.required === false) return finish(schema, options);
    const labelled = options.label ? schema.label(options.label) : schema;
    return labelled.test(
      'required-media',
      (params: YupMessageParams) =>
        options.message ?? yupT('yup.mixed.required', { path: yupFieldPath(params) }),
      hasMedia
    );
  },
};
