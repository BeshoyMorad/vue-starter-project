import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';
import i18n, { loadLocaleMessages } from '@/locales';
import { isOnline } from '@/composables/useNetwork';
import { warn } from '@/utils/toast';
import { handleOffline, handleOnline, tryAgain } from './offline';
import { paths } from './paths';

const router = vi.hoisted(() => ({
  push: vi.fn(),
  currentRoute: { value: { name: 'dashboard', fullPath: '/orders?page=2', query: {} } as Route },
}));

vi.mock('@/router', () => ({ default: router }));

interface Route {
  name: string;
  fullPath: string;
  query: Record<string, string>;
}

vi.mock('@/utils/toast', () => ({ warn: vi.fn() }));

beforeAll(async () => {
  await loadLocaleMessages('en');
  (i18n.global.locale as { value: string }).value = 'en';
});

// The starter's offline page flow. It keeps only what the flow needs: the `?redirect=` query
// carries the page to return to, so nothing is stored.

const setRoute = (route: Route) => {
  router.currentRoute.value = route;
};

describe('offline flow', () => {
  beforeEach(() => {
    router.push.mockClear();
    vi.mocked(warn).mockClear();
    isOnline.value = true;
    setRoute({ name: 'dashboard', fullPath: '/orders?page=2', query: {} });
  });

  describe('handleOffline', () => {
    it('marks the app offline and redirects to no-internet with the current page in the query', () => {
      handleOffline();

      expect(isOnline.value).toBe(false);
      expect(router.push).toHaveBeenCalledWith({
        name: paths.errors.noInternet,
        query: { redirect: '/orders?page=2' },
      });
    });

    it('uses an explicit target when given one', () => {
      handleOffline('/custom');

      expect(router.push).toHaveBeenCalledWith({
        name: paths.errors.noInternet,
        query: { redirect: '/custom' },
      });
    });

    it('does not redirect again when already on the no-internet page', () => {
      setRoute({ name: paths.errors.noInternet, fullPath: '/no-internet', query: {} });

      handleOffline();

      expect(isOnline.value).toBe(false);
      expect(router.push).not.toHaveBeenCalled();
    });
  });

  describe('handleOnline', () => {
    it('only flips the flag when the user is not on the no-internet page', () => {
      isOnline.value = false;

      handleOnline();

      expect(isOnline.value).toBe(true);
      expect(router.push).not.toHaveBeenCalled();
    });

    it('returns to the page in the redirect query', () => {
      setRoute({
        name: paths.errors.noInternet,
        fullPath: '/no-internet',
        query: { redirect: '/orders' },
      });

      handleOnline();

      expect(router.push).toHaveBeenCalledWith('/orders');
    });

    it('falls back to the dashboard when there is no redirect', () => {
      setRoute({ name: paths.errors.noInternet, fullPath: '/no-internet', query: {} });

      handleOnline();

      expect(router.push).toHaveBeenCalledWith({ name: paths.dashboard.root });
    });
  });

  describe('tryAgain', () => {
    it('goes back online when the browser is online', () => {
      isOnline.value = false;

      tryAgain();

      expect(isOnline.value).toBe(true);
      expect(warn).not.toHaveBeenCalled();
    });

    it('warns when the browser is still offline', () => {
      vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);

      tryAgain();

      expect(warn).toHaveBeenCalledWith('You are still offline. Please check your connection.');
    });
  });
});
