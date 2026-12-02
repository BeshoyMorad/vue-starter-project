import * as yup from 'yup';
import { defineEnv } from '@/utils/defineEnv';

// The variables this app needs. Edit the schema; `defineEnv` validates it against the source.
const envSchema = yup.object({
  VITE_API_BASE_URL: yup.string().required(),
  VITE_APP_ENV: yup.string().oneOf(['development', 'production', 'staging']).default('development'),
  VITE_ENABLE_DEVTOOLS: yup
    .boolean()
    .transform((val) => String(val) === 'true')
    .default(false),
});

const env = defineEnv(envSchema, import.meta.env);

// The strongly typed config object the rest of the app reads
export const config = {
  apiBaseUrl: env.VITE_API_BASE_URL,
  env: env.VITE_APP_ENV,
  enableDevtools: Boolean(env.VITE_ENABLE_DEVTOOLS),
} as const;
