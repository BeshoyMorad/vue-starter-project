import { describe, it, expect, vi, beforeEach } from 'vitest';
import { nextTick } from 'vue';
import { paths } from '@/router/paths';
import { useAuthRedirect } from './useAuthRedirect';

const router = vi.hoisted(() => ({
  push: vi.fn(),
  currentRoute: { value: { fullPath: '/', query: {} } },
}));

vi.mock('@/router', () => ({ default: router }));

// Where the app sends the user after login: the page they were heading to, or a fallback.

describe('useAuthRedirect', () => {
  beforeEach(() => {
    sessionStorage.clear();
    router.push.mockClear();
  });

  it('sends the user to the saved url after login, once', () => {
    const redirect = useAuthRedirect();
    redirect.saveRedirectUrl('/orders?page=2');

    redirect.handleRedirect();
    redirect.handleRedirect();

    expect(router.push).toHaveBeenNthCalledWith(1, '/orders?page=2');
    expect(router.push).toHaveBeenNthCalledWith(2, { name: paths.dashboard.root });
  });

  it('goes to the dashboard when nothing was saved', () => {
    useAuthRedirect().handleRedirect();

    expect(router.push).toHaveBeenCalledWith({ name: paths.dashboard.root });
  });

  it('goes to a custom fallback route name', () => {
    useAuthRedirect().handleRedirect(paths.dashboard.starter);

    expect(router.push).toHaveBeenCalledWith({ name: paths.dashboard.starter });
  });

  it('prefers the saved url over the fallback', () => {
    const redirect = useAuthRedirect();
    redirect.saveRedirectUrl('/orders');

    redirect.handleRedirect(paths.dashboard.starter);

    expect(router.push).toHaveBeenCalledTimes(1);
    expect(router.push).toHaveBeenCalledWith('/orders');
  });

  it('ignores an empty url', () => {
    const redirect = useAuthRedirect();

    redirect.saveRedirectUrl('');
    redirect.handleRedirect();

    expect(router.push).toHaveBeenCalledWith({ name: paths.dashboard.root });
  });

  it('survives a page reload: the saved url lives in session storage', async () => {
    useAuthRedirect().saveRedirectUrl('/orders');
    await nextTick(); // session storage is written on the next tick

    useAuthRedirect().handleRedirect();

    expect(router.push).toHaveBeenCalledWith('/orders');
  });
});
