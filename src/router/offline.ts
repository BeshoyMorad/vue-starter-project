import { isOnline } from '@/composables/useNetwork';
import router from '@/router';
import i18n from '@/locales';
import { warn } from '@/utils/toast';
import { paths } from './paths';

// The starter's offline behavior: send the user to the no-internet page, remember where they
// were in `?redirect=`, and send them back when the connection returns. This file is yours;
// change it or drop it, and `useNetwork` keeps working.

export const handleOffline = (target?: string) => {
  isOnline.value = false;

  const route = router.currentRoute.value;
  if (route.name === paths.errors.noInternet) return;

  router.push({
    name: paths.errors.noInternet,
    query: { redirect: target ?? route.fullPath },
  });
};

export const handleOnline = () => {
  isOnline.value = true;

  const route = router.currentRoute.value;
  if (route.name !== paths.errors.noInternet) return;

  const { redirect } = route.query;
  router.push(typeof redirect === 'string' && redirect ? redirect : { name: paths.dashboard.root });
};

export const tryAgain = () => {
  if (navigator.onLine) {
    handleOnline();
  } else {
    warn(i18n.global.t('common.stillOffline'));
  }
};
