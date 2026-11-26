import axios from 'axios';
import { config } from '@/config/env';

// The shared client, with nothing but its defaults. Request and response behavior (auth header,
// 401/403/500 handling, token refresh, offline) lives in `./interceptors`, which `main.ts`
// attaches. Attach your own with `api.interceptors.request.use` and `api.interceptors.response.use`.
export const api = axios.create({
  baseURL: config.apiBaseUrl,
  timeout: 10000,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
  },
});
