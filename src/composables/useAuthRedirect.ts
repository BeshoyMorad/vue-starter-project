import { useSessionStorage } from '@vueuse/core';
import router from '@/router';
import { paths } from '@/router/paths';

const REDIRECT_URL_KEY = 'redirect_url';

/**
 * Remember where an unauthenticated user was heading, and send them there after login.
 * `saveRedirectUrl` is called by the auth guard; `handleRedirect` by the login flow.
 */
export const useAuthRedirect = () => {
  const savedUrl = useSessionStorage<string | null>(REDIRECT_URL_KEY, null);

  const saveRedirectUrl = (url: string) => {
    if (url) savedUrl.value = url;
  };

  const handleRedirect = (fallbackRouteName: string = paths.dashboard.root) => {
    const url = savedUrl.value;
    savedUrl.value = null;
    router.push(url ?? { name: fallbackRouteName });
  };

  return { saveRedirectUrl, handleRedirect };
};
