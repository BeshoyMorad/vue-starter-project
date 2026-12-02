import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { array, number, string, ValidationError } from 'yup';
import i18n, { loadLocaleMessages } from '@/locales';
import { setupYupLocale } from './locale';

// Characterization specs: Yup's default messages come from vue-i18n and follow the active
// locale at validation time. `setupYupLocale(t)` in Phase 3 must keep this.

const message = (run: () => unknown): string => {
  try {
    run();
  } catch (err) {
    if (err instanceof ValidationError) return err.message;
    throw err;
  }
  throw new Error('validation passed');
};

const setLocale = (locale: string) => {
  (i18n.global.locale as { value: string }).value = locale;
};

describe('setupYupLocale', () => {
  beforeAll(async () => {
    await loadLocaleMessages('en');
    setLocale('en');
    setupYupLocale(i18n.global.t as never);
  });

  afterEach(() => {
    setLocale('en');
  });

  it('translates required with the field label', () => {
    expect(message(() => string().required().label('Email').validateSync(''))).toBe(
      'Email is required'
    );
  });

  it('falls back to the field path when there is no label', () => {
    const schema = string().required();

    expect(message(() => schema.validateSync('', { path: 'email' } as never))).toContain('email');
  });

  it('passes the limit into string, number and array messages', () => {
    expect(message(() => string().min(3).label('Name').validateSync('ab'))).toContain('3');
    expect(message(() => number().max(5).label('Age').validateSync(9))).toContain('5');
    expect(message(() => array().min(2).label('Tags').validateSync([]))).toContain('2');
  });

  it('follows the active locale at validation time', () => {
    i18n.global.setLocaleMessage('xx', { yup: { mixed: { required: '{path} XX' } } } as never);
    const schema = string().required().label('Email');
    expect(message(() => schema.validateSync(''))).toBe('Email is required');

    setLocale('xx');

    expect(message(() => schema.validateSync(''))).toBe('Email XX');
  });
});
