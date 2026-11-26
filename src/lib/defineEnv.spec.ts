import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as yup from 'yup';
import { defineEnv } from './defineEnv';

const schema = yup.object({
  API_URL: yup.string().required(),
  MODE: yup.string().oneOf(['dev', 'prod']).default('dev'),
  DEBUG: yup
    .boolean()
    .transform((val) => String(val) === 'true')
    .default(false),
});

describe('defineEnv', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns the validated values from any source object', () => {
    expect(defineEnv(schema, { API_URL: 'https://api.test', MODE: 'prod', DEBUG: 'true' })).toEqual(
      {
        API_URL: 'https://api.test',
        MODE: 'prod',
        DEBUG: true,
      }
    );
  });

  it('applies defaults and strips variables the schema does not define', () => {
    const env = defineEnv(schema, { API_URL: 'x', SECRET: 'nope' });

    expect(env).toEqual({ API_URL: 'x', MODE: 'dev', DEBUG: false });
    expect(env).not.toHaveProperty('SECRET');
  });

  it('lists every problem, then throws', () => {
    expect(() => defineEnv(schema, { MODE: 'staging' })).toThrow(
      'Fix environment variables before starting'
    );

    const logged = errorSpy.mock.calls.map((call: unknown[]) => String(call[0])).join('\n');
    expect(logged).toContain('API_URL');
    expect(logged).toContain('MODE');
  });

  it('keeps the validation error as the cause', () => {
    try {
      defineEnv(schema, {});
    } catch (error) {
      expect((error as Error).cause).toBeInstanceOf(yup.ValidationError);
      return;
    }
    throw new Error('expected defineEnv to throw');
  });

  it('works with a differently shaped source, such as a runtime config', () => {
    const runtimeSchema = yup.object({ apiBaseUrl: yup.string().required() });

    expect(defineEnv(runtimeSchema, { apiBaseUrl: 'https://api.test' })).toEqual({
      apiBaseUrl: 'https://api.test',
    });
  });
});
