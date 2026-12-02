import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { defineComponent } from 'vue';
import { mount, type VueWrapper } from '@vue/test-utils';
import { isOnline, useNetwork, type UseNetworkOptions } from './useNetwork';

// `useNetwork` is connection state and listeners, nothing about routes. What happens when the
// connection drops is the app's call, passed in as callbacks.

const mounted: VueWrapper[] = [];

const mountNetwork = (options?: UseNetworkOptions) => {
  let result!: ReturnType<typeof useNetwork>;
  const wrapper = mount(
    defineComponent({
      setup() {
        result = useNetwork(options);
        result.initListeners();
        return () => null;
      },
    })
  );
  mounted.push(wrapper);
  return { wrapper, result };
};

describe('useNetwork', () => {
  beforeEach(() => {
    isOnline.value = true;
    vi.restoreAllMocks();
  });

  afterEach(() => {
    // Listeners are on window, so every mounted component must go before the next test
    mounted.splice(0).forEach((wrapper) => wrapper.unmount());
  });

  it('exposes the shared isOnline flag', () => {
    const { result } = mountNetwork();

    expect(result.isOnline).toBe(isOnline);
  });

  it('flips isOnline and calls the callbacks when the browser changes state', () => {
    const onOffline = vi.fn();
    const onOnline = vi.fn();
    mountNetwork({ onOffline, onOnline });

    window.dispatchEvent(new Event('offline'));
    expect(isOnline.value).toBe(false);
    expect(onOffline).toHaveBeenCalledTimes(1);

    window.dispatchEvent(new Event('online'));
    expect(isOnline.value).toBe(true);
    expect(onOnline).toHaveBeenCalledTimes(1);
  });

  it('works without callbacks', () => {
    mountNetwork();

    window.dispatchEvent(new Event('offline'));

    expect(isOnline.value).toBe(false);
  });

  it('treats a browser that is already offline as offline on mount', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const onOffline = vi.fn();

    mountNetwork({ onOffline });

    expect(isOnline.value).toBe(false);
    expect(onOffline).toHaveBeenCalledTimes(1);
  });

  it('stops listening when the component unmounts', () => {
    const onOffline = vi.fn();
    const { wrapper } = mountNetwork({ onOffline });

    wrapper.unmount();
    window.dispatchEvent(new Event('offline'));

    expect(onOffline).not.toHaveBeenCalled();
    expect(isOnline.value).toBe(true);
  });
});
