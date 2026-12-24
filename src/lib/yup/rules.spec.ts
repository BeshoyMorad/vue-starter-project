import { describe, it, expect, beforeAll } from 'vitest';
import * as yup from 'yup';
import { setupYupLocale } from './locale';
import { rules } from './rules';

beforeAll(() => setupYupLocale());

/** The error message, or `true` when the value passes. */
const check = (schema: yup.Schema, value: unknown, extra: Record<string, unknown> = {}) =>
  yup
    .object({
      field: schema,
      ...Object.fromEntries(Object.entries(extra).map(([k]) => [k, yup.mixed()])),
    })
    .validate({ field: value, ...extra })
    .then(() => true as const)
    .catch((error: yup.ValidationError) => error.message);

describe('options every rule takes', () => {
  it('required by default, with the field key in the message', async () => {
    expect(await check(rules.email(), undefined)).toBe('field is required');
    expect(await check(rules.email(), '')).toBe('field is required');
  });

  it('label names the field in every message', async () => {
    expect(await check(rules.email({ label: 'Email' }), '')).toBe('Email is required');
    expect(await check(rules.email({ label: 'Email' }), 'nope')).toBe(
      'Email must be a valid email'
    );
  });

  it('required: false lets the field be empty, and still checks it when filled', async () => {
    const phone = rules.phone({ required: false });

    expect(await check(phone, undefined)).toBe(true);
    expect(await check(phone, null)).toBe(true);
    expect(await check(phone, '')).toBe(true);
    expect(await check(phone, '+1555')).toBe('field must be a valid phone number');
  });

  it('message replaces the text of the rule’s own check', async () => {
    expect(await check(rules.phone({ message: 'Bad phone' }), '+1555')).toBe('Bad phone');
  });

  it('the result is a normal yup schema that can be extended', async () => {
    const lowercase = rules.text().matches(/^[a-z]+$/, 'lowercase only');

    expect(await check(lowercase, 'ABC')).toBe('lowercase only');
  });
});

describe.each<[string, yup.Schema, unknown[], unknown[]]>([
  ['text', rules.text({ min: 2, max: 4 }), ['ab', ' abcd '], ['a', 'abcde']],
  ['email', rules.email(), ['a@b.co'], ['a@', 'a b@c.d']],
  ['url', rules.url(), ['https://x.io/a'], ['x.io', 'not a url']],
  ['phone', rules.phone(), ['+201001234567', '+14155552671'], ['+1555', '0100', 'abc']],
  ['password', rules.password(), ['Abcdef1!'], ['abcdef1!', 'ABCDEF1!', 'Abcdefg!', 'Ab1!']],
  ['otp', rules.otp({ length: 4 }), ['1234'], ['123', '12345', '12a4']],
  ['number', rules.number({ min: 1, max: 5, integer: true }), [1, 5], [0, 6, 2.5]],
  ['slider', rules.slider({ min: 0, max: 10, step: 2.5 }), [0, 2.5, 10], [-1, 11, 1]],
  ['slider default bounds', rules.slider(), [0, 100, 33], [-1, 101]],
  [
    'range',
    rules.range({ min: 0, max: 100, step: 5, minGap: 10 }),
    [
      [0, 10],
      [20, 100],
    ],
    [[0, 5], [30, 20], [0, 7], [0, 101], [5], [1, 2, 3]],
  ],
  ['positiveNumber', rules.positiveNumber(), [0, 3.5], [-1]],
  ['percentage', rules.percentage(), [0, 100], [-1, 101]],
  ['price', rules.price(), [0, 9.99, 10], [-1, 1.234]],
  [
    'date',
    rules.date({ min: new Date(2024, 0, 1) }),
    [new Date(2024, 5, 1)],
    [new Date(2023, 0, 1), 'x'],
  ],
  [
    'date future',
    rules.date({ future: true }),
    [new Date(Date.now() + 86_400_000)],
    [new Date(2000, 0, 1)],
  ],
  [
    'date past',
    rules.date({ past: true }),
    [new Date(2000, 0, 1)],
    [new Date(Date.now() + 86_400_000)],
  ],
  ['accepted', rules.accepted(), [true], [false]],
  ['oneOf', rules.oneOf(['a', 'b']), ['a'], ['c']],
  ['list', rules.list({ max: 2 }), [['a'], ['a', 'b']], [[], ['a', 'b', 'c']]],
  ['color', rules.color(), ['#1a2b3c', '#fff'], ['red', '#12345']],
  [
    'media',
    rules.media(),
    // One media (image upload) or a list of them (file upload), where any one that is there counts.
    [
      { file: {} },
      { mediaId: '7' },
      { initialUrl: '/a.png' },
      [{ initialUrl: '/a.png', wasRemoved: true }, { file: {} }],
    ],
    [
      null,
      { initialUrl: '/a.png', wasRemoved: true },
      [],
      [{ initialUrl: '/a.png', wasRemoved: true }],
    ],
  ],
])('rules.%s', (_name, schema, valid, invalid) => {
  it.each(valid.map((value) => [value]))('accepts %j', async (value) => {
    expect(await check(schema, value)).toBe(true);
  });

  it.each(invalid.map((value) => [value]))('rejects %j', async (value) => {
    expect(await check(schema, value)).not.toBe(true);
  });
});

describe('messages of the rules’ own checks', () => {
  it.each<[string, yup.Schema, unknown, string]>([
    [
      'password',
      rules.password({ label: 'Password' }),
      'abc',
      'Password must be at least 8 characters with an uppercase letter, a lowercase letter, a number and a symbol',
    ],
    ['otp', rules.otp({ label: 'Code' }), '12', 'Code must be 6 digits'],
    ['price', rules.price({ label: 'Price' }), 1.234, 'Price can have at most 2 decimal places'],
    ['accepted', rules.accepted({ label: 'Terms' }), false, 'Terms must be accepted'],
    ['color', rules.color({ label: 'Color' }), 'red', 'Color must be a color like #1A2B3C'],
    ['media', rules.media({ label: 'Logo' }), null, 'Logo is required'],
  ])('%s', async (_name, schema, value, message) => {
    expect(await check(schema, value)).toBe(message);
  });
});

describe('rules.confirmPassword', () => {
  it('must equal the password field (or the field you name)', async () => {
    const schema = yup.object({ password: yup.string(), confirm: rules.confirmPassword() });

    await expect(
      schema.validate({ password: 'Abc1!xyz', confirm: 'Abc1!xyz' })
    ).resolves.toBeTruthy();
    await expect(schema.validate({ password: 'Abc1!xyz', confirm: 'other' })).rejects.toThrow(
      'confirm must match the password'
    );
  });
});

describe('rules.list', () => {
  it('a required list needs at least one item; an optional one may be empty', async () => {
    expect(await check(rules.list(), [])).not.toBe(true);
    expect(await check(rules.list({ required: false }), [])).toBe(true);
  });
});
