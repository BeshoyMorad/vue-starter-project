import * as yup from 'yup';

/**
 * Validates environment variables against a Yup schema and returns the typed result. It stops at
 * the first problem it can report in full: every invalid variable is listed, then it throws.
 *
 * `source` is whatever holds your variables: `import.meta.env` for Vite, a Nuxt `runtimeConfig`,
 * `process.env`, or a plain object in a test.
 */
export function defineEnv<TSchema extends yup.AnyObjectSchema>(
  schema: TSchema,
  source: object
): yup.InferType<TSchema> {
  try {
    return schema.validateSync(source, {
      abortEarly: false, // Catch all errors at once, not just the first one
      stripUnknown: true, // Remove variables the schema does not define
    });
  } catch (error) {
    if (error instanceof yup.ValidationError) {
      // eslint-disable-next-line no-console
      console.error('❌ Invalid or missing Environment Variables:');
      error.inner.forEach((err) => {
        // eslint-disable-next-line no-console
        console.error(`   - ${err.path}: ${err.message}`);
      });
    }
    throw new Error('Fix environment variables before starting the application.', {
      cause: error,
    });
  }
}
