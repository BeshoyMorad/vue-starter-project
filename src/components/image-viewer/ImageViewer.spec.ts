import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import ImageViewer from './ImageViewer.vue';

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

const images = [
  { src: 'https://cdn.test/a.png', alt: 'A', caption: 'First', name: 'a.png' },
  { src: 'https://cdn.test/b.png', alt: 'B' },
  { src: 'https://cdn.test/c.png', alt: 'C' },
];

const mounted: VueWrapper[] = [];
const open = async (props: Record<string, unknown> = {}) => {
  const wrapper = mount(ImageViewer, {
    props: { images, open: true, testId: 'iv', ...props },
    attachTo: document.body,
  });
  mounted.push(wrapper as unknown as VueWrapper);
  await flushPromises();
  return wrapper;
};
// The viewer renders in a portal, so it is found in the document.
const q = (id: string) => document.body.querySelector<HTMLElement>(`[data-test-id="iv-${id}"]`);
const click = async (id: string) => {
  q(id)?.click();
  await flushPromises();
};
const style = () => q('image')?.getAttribute('style') ?? '';

afterEach(() => {
  mounted.splice(0).forEach((w) => w.unmount());
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('ImageViewer', () => {
  it('renders nothing while closed and the first image when open', async () => {
    const closed = await open({ open: false });
    expect(q('image')).toBeNull();
    closed.unmount();
    await open();
    expect(q('image')?.getAttribute('src')).toBe(images[0]?.src);
    expect(q('image')?.getAttribute('alt')).toBe('A');
    expect(q('caption')?.textContent).toContain('First');
  });

  it('takes a single url and hides the list controls', async () => {
    await open({ images: 'https://cdn.test/only.png' });
    expect(q('counter')).toBeNull();
    expect(q('next')).toBeNull();
    expect(q('thumb-0')).toBeNull();
  });

  it('refuses a script url', async () => {
    await open({ images: ['javascript:alert(1)'] });
    expect(q('image')).toBeNull();
  });

  it('moves between images with the buttons, the keys and the thumbnails, and says where it is', async () => {
    const w = await open();
    expect(q('counter')?.textContent?.trim()).toBe('1 of 3');
    await click('next');
    expect(q('image')?.getAttribute('alt')).toBe('B');
    expect(w.emitted('update:index')?.at(-1)).toEqual([1]);
    document.body
      .querySelector('[data-slot="image-viewer"]')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await flushPromises();
    expect(q('image')?.getAttribute('alt')).toBe('C');
    await click('thumb-0');
    expect(q('image')?.getAttribute('alt')).toBe('A');
  });

  it('stops at the ends unless it loops', async () => {
    await open();
    expect(q('previous')?.hasAttribute('disabled')).toBe(true);
    await click('thumb-2');
    expect(q('next')?.hasAttribute('disabled')).toBe(true);
    mounted.pop()?.unmount();
    document.body.innerHTML = '';
    await open({ loop: true });
    expect(q('previous')?.hasAttribute('disabled')).toBe(false);
    await click('previous');
    expect(q('image')?.getAttribute('alt')).toBe('C');
  });

  it('zooms in and out within the limits and shows the level', async () => {
    await open({ maxZoom: 2 });
    expect(q('zoom-level')?.textContent).toBe('100%');
    expect(q('zoom-out')?.hasAttribute('disabled')).toBe(true);
    await click('zoom-in');
    expect(q('zoom-level')?.textContent).toBe('150%');
    await click('zoom-in');
    expect(q('zoom-level')?.textContent).toBe('200%');
    expect(q('zoom-in')?.hasAttribute('disabled')).toBe(true);
    await click('zoom-out');
    expect(q('zoom-level')?.textContent).toBe('150%');
  });

  it('rotates, flips and resets', async () => {
    await open();
    await click('flip-x');
    expect(style()).toContain('scale(-1, 1)');
    await click('flip-y');
    expect(style()).toContain('scale(-1, -1)');
    await click('rotate-right');
    expect(style()).toContain('rotate(90deg)');
    await click('rotate-left');
    await click('rotate-left');
    expect(style()).toContain('rotate(270deg)');
    await click('reset');
    expect(style()).toContain('rotate(0deg)');
    expect(style()).toContain('scale(1, 1)');
  });

  it('flips the screen axis the user sees after a quarter turn', async () => {
    await open();
    await click('rotate-right');
    await click('flip-x');
    // The picture is turned, so the screen's horizontal flip is the picture's vertical one.
    expect(style()).toContain('scale(1, -1)');
  });

  it('starts the next image fitted and unrotated', async () => {
    await open();
    await click('rotate-right');
    await click('zoom-in');
    await click('next');
    expect(style()).toContain('rotate(0deg)');
    expect(q('zoom-level')?.textContent).toBe('100%');
  });

  it('zooms with the keys', async () => {
    await open();
    const content = document.body.querySelector('[data-slot="image-viewer"]');
    content?.dispatchEvent(new KeyboardEvent('keydown', { key: '+', bubbles: true }));
    await flushPromises();
    expect(q('zoom-level')?.textContent).toBe('150%');
    content?.dispatchEvent(new KeyboardEvent('keydown', { key: '0', bubbles: true }));
    await flushPromises();
    expect(q('zoom-level')?.textContent).toBe('100%');
  });

  it('shows only the actions asked for', async () => {
    await open({ actions: ['download'] });
    expect(q('download')).not.toBeNull();
    expect(q('zoom-in')).toBeNull();
    expect(q('rotate-left')).toBeNull();
    expect(q('close')).not.toBeNull();
  });

  it('downloads the shown image under its name', async () => {
    const saved: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      saved.push(this.download);
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Promise.reject(new Error('cors')))
    );
    await open();
    await click('download');
    expect(saved).toEqual(['a.png']);
  });

  it('shows a message when the picture cannot load', async () => {
    await open();
    q('image')?.dispatchEvent(new Event('error'));
    await flushPromises();
    expect(document.body.querySelector('[role="alert"]')?.textContent).toContain(
      'could not be loaded'
    );
  });

  it('closes with the close button', async () => {
    const w = await open();
    await click('close');
    expect(w.emitted('update:open')?.at(-1)).toEqual([false]);
  });

  it('uses the given labels', async () => {
    await open({ labels: { zoomIn: 'Agrandir' } });
    expect(q('zoom-in')?.getAttribute('aria-label')).toBe('Agrandir');
  });
});
