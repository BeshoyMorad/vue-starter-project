import { describe, it, expect } from 'vitest';
import * as yup from 'yup';
import { setupYupLocale } from './locale';
import { createYupTranslator } from './messages';
import { rules } from './rules';

describe('createYupTranslator', () => {
  const t = createYupTranslator({ a: { b: 'Hello {name}, {missing}' }, plain: 'Plain' });

  it('finds nested keys, with or without the yup. prefix', () => {
    expect(t('yup.plain')).toBe('Plain');
    expect(t('a.b', { name: 'Ann' })).toBe('Hello Ann, {missing}');
  });

  it('fills every placeholder and keeps one without a value', () => {
    expect(t('yup.a.b', { name: 'Ann', missing: 0 })).toBe('Hello Ann, 0');
  });

  it('returns the key for an unknown key or a group', () => {
    expect(t('yup.nope.x')).toBe('yup.nope.x');
    expect(t('yup.a')).toBe('yup.a');
  });
});

describe('setupYupLocale without a translator', () => {
  const message = async (schema: yup.Schema, value: unknown) => {
    try {
      await schema.validate(value);
      return null;
    } catch (error) {
      return (error as yup.ValidationError).message;
    }
  };

  it('writes English messages for yup rules and the shared rules', async () => {
    setupYupLocale();

    expect(await message(yup.object({ name: yup.string().required() }), {})).toBe(
      'name is required'
    );
    expect(await message(yup.object({ n: yup.string().min(3) }), { n: 'a' })).toBe(
      'n must be at least 3 characters'
    );
    expect(await message(rules.password({ label: 'Password' }), 'abc')).toMatch(
      /^Password must be at least 8 characters/
    );
    expect(await message(rules.phone({ label: 'Phone' }), 'x')).toBe(
      'Phone must be a valid phone number'
    );
  });

  it('still takes a translator of your own', async () => {
    setupYupLocale(() => 'مطلوب');

    expect(await message(yup.object({ name: yup.string().required() }), {})).toBe('مطلوب');
    setupYupLocale();
  });
});
