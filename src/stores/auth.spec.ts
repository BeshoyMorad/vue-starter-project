import { describe, it, expect, vi, beforeEach } from 'vitest';
import { nextTick } from 'vue';
import { createTestingPinia } from '@pinia/testing';
import { queryClient } from '@/config/queryClient';
import { paths } from '@/router/paths';
import { useAuthStore } from './auth';

const router = vi.hoisted(() => ({
  push: vi.fn(),
  currentRoute: { value: { fullPath: '/', query: {} } },
}));

vi.mock('@/router', () => ({ default: router }));

// Characterization specs for the auth store. Note what is NOT here: real refresh and a real
// `isAuthenticated`. Both are stubs in the starter, and the specs pin them as stubs.

describe('auth store', () => {
  let auth: ReturnType<typeof useAuthStore>;

  beforeEach(() => {
    localStorage.clear();
    createTestingPinia({ stubActions: false });
    auth = useAuthStore();
    router.push.mockClear();
  });

  it('starts signed out', () => {
    expect(auth.accessToken).toBe('');
    expect(auth.refreshToken).toBe('');
    expect(auth.user).toBeNull();
  });

  it('login stores both tokens and the user, and persists them', async () => {
    await auth.login({ access_token: 'a', refresh_token: 'r', user: { id: 1 } });
    await nextTick();

    expect(auth.accessToken).toBe('a');
    expect(auth.refreshToken).toBe('r');
    expect(auth.user).toEqual({ id: 1 });
    expect(localStorage.getItem('app_access_token')).toBe('a');
    expect(localStorage.getItem('app_refresh_token')).toBe('r');
    expect(JSON.parse(localStorage.getItem('user') ?? 'null')).toEqual({ id: 1 });
  });

  it('clearAuth wipes the session, clears the query cache and goes to login', async () => {
    await auth.login({ access_token: 'a', refresh_token: 'r', user: { id: 1 } });
    const clear = vi.spyOn(queryClient, 'clear');

    auth.clearAuth();

    expect(auth.accessToken).toBe('');
    expect(auth.refreshToken).toBe('');
    expect(auth.user).toBeNull();
    expect(clear).toHaveBeenCalledTimes(1);
    expect(router.push).toHaveBeenCalledWith({ name: paths.auth.login });
  });

  it('is always authenticated (stub: the starter does not derive it from the token yet)', () => {
    expect(auth.isAuthenticated).toBe(true);
  });

  it('getRefreshToken is a stub that leaves the tokens untouched', async () => {
    await auth.login({ access_token: 'a', refresh_token: 'r', user: null });

    await auth.getRefreshToken();

    expect(auth.accessToken).toBe('a');
    expect(auth.refreshToken).toBe('r');
  });
});
