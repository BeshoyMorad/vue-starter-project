import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import router from '@/router';
import { handleOffline } from '@/router/offline';
import { paths } from '@/router/paths';
import { useAuthStore } from '@/stores/auth';
import { getDeviceId } from '@/utils/device';

// The starter's default API behavior, written as plain Axios interceptors. This file is yours:
// edit it, replace it, or attach different interceptors (or none) to the client. Nothing else
// depends on what is in here.

interface RetryableRequest extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

/** Adds the JSON headers, the device id and the bearer token to every request. */
function onRequest(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  config.headers.set('Accept', 'application/json');
  config.headers.set('Content-Type', 'application/json');
  config.headers.set('device-id', getDeviceId());

  const { accessToken } = useAuthStore();
  if (accessToken) config.headers.set('Authorization', `Bearer ${accessToken}`);

  return config;
}

export function setupApiInterceptors(client: AxiosInstance): void {
  let isRefreshing = false;
  let refreshSubscribers: ((token: string) => void)[] = [];

  // 419 means the token expired or is invalid: refresh once, then retry the request
  async function refreshAndRetry(request: RetryableRequest) {
    if (isRefreshing) {
      return new Promise((resolve) => {
        refreshSubscribers.push((token: string) => {
          request.headers.set('Authorization', `Bearer ${token}`);
          resolve(client(request));
        });
      });
    }

    const auth = useAuthStore();
    request._retry = true;
    isRefreshing = true;

    try {
      await auth.getRefreshToken();
      const token = auth.accessToken;
      if (!token) throw new Error('Refresh failed - no valid token');

      refreshSubscribers.forEach((subscriber) => subscriber(token));
      refreshSubscribers = [];
      request.headers.set('Authorization', `Bearer ${token}`);
      return client(request);
    } catch (refreshError) {
      refreshSubscribers = [];
      auth.clearAuth();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }

  async function onResponseError(error: AxiosError) {
    if (!error.response) {
      if (!navigator.onLine) handleOffline();
      return Promise.reject(error);
    }

    const { status } = error.response;
    if (status === 401) useAuthStore().clearAuth();
    else if (status === 403) void router.push({ name: paths.errors.accessDenied });
    else if (status === 500) void router.push({ name: paths.errors.serverError });
    else if (status === 419) {
      const request = error.config as RetryableRequest | undefined;
      if (request && !request._retry) return refreshAndRetry(request);
    }

    return Promise.reject(error);
  }

  client.interceptors.request.use(onRequest, (err) => Promise.reject(err));
  client.interceptors.response.use((res) => res, onResponseError);
}
