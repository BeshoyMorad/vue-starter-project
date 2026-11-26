import { onMounted, onUnmounted, ref } from 'vue';

export const isOnline = ref(typeof navigator !== 'undefined' ? navigator.onLine : true);

export interface UseNetworkOptions {
  /** Called when the browser goes offline, and once on mount if it already is. */
  onOffline?: () => void;
  /** Called when the browser comes back online. */
  onOnline?: () => void;
}

/**
 * Connection state and nothing else. What to do when the connection drops (show a page, a
 * banner, a toast) is up to the app: pass `onOffline` and `onOnline`. The starter's no-internet
 * page flow is in `@/router/offline`.
 */
export const useNetwork = (options: UseNetworkOptions = {}) => {
  const goOffline = () => {
    isOnline.value = false;
    options.onOffline?.();
  };

  const goOnline = () => {
    isOnline.value = true;
    options.onOnline?.();
  };

  const initListeners = () => {
    onMounted(() => {
      window.addEventListener('offline', goOffline);
      window.addEventListener('online', goOnline);

      if (!navigator.onLine) goOffline();
    });

    onUnmounted(() => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    });
  };

  return { isOnline, initListeners };
};
