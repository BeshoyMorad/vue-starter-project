import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { VueWrapper } from '@vue/test-utils';
import i18n, { loadLocaleMessages } from '@/locales';
import type { MediaValue } from '@/types/media';
import { mountWithProviders } from '@/tests/setup';
import BaseImageUpload from './BaseImageUpload.vue';

// Behavior of the single-image field: picking, replacing, clearing and validating a file.

const existing: MediaValue = {
  file: null,
  tempUrl: '',
  mediaId: 'm1',
  initialUrl: 'https://cdn.test/old.png',
  isChanged: false,
  wasRemoved: false,
};

const png = (name = 'new.png') => new File(['x'], name, { type: 'image/png' });

let counter = 0;
const mounted: VueWrapper[] = [];
const messages = vi.hoisted<string[]>(() => []);
// Records what each message says instead of showing it.
vi.mock('vue-sonner', () => {
  const capture = (content: { props?: { body?: string; title?: string } }) =>
    messages.push(content.props?.body || content.props?.title || '');
  return { toast: { info: capture, success: capture, warning: capture, error: capture } };
});

const mount = (props: Record<string, unknown> = {}) => {
  const wrapper = mountWithProviders(BaseImageUpload as never, {
    props: { testId: 'iu', modelValue: existing, sizePreset: 'avatar', ...props },
    global: { plugins: [i18n] },
    attachTo: document.body,
  });
  mounted.push(wrapper as unknown as VueWrapper);
  return wrapper;
};

const emitted = (wrapper: ReturnType<typeof mount>) =>
  wrapper.emitted('update:modelValue')?.map(([value]) => value as MediaValue) ?? [];

const pick = async (wrapper: ReturnType<typeof mount>, file: File) => {
  const input = wrapper.find('input[type="file"]');
  Object.defineProperty(input.element, 'files', { value: [file], configurable: true });
  await input.trigger('change');
};

beforeEach(async () => {
  counter = 0;
  URL.createObjectURL = vi.fn(() => `blob:test-${++counter}`);
  URL.revokeObjectURL = vi.fn();
  await loadLocaleMessages('en');
  (i18n.global.locale as { value: string }).value = 'en';
});

afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount());
  messages.length = 0;
  vi.restoreAllMocks();
});

describe('BaseImageUpload', () => {
  it('replaces the image with the picked file and marks the old one for removal', async () => {
    const wrapper = mount();
    const file = png();

    await pick(wrapper, file);

    expect(emitted(wrapper)).toEqual([
      {
        file,
        tempUrl: 'blob:test-1',
        fileName: 'new.png',
        mediaId: null,
        initialUrl: 'https://cdn.test/old.png',
        isChanged: true,
        wasRemoved: true,
      },
    ]);
  });

  it('revokes the previous temporary url when a second file replaces the first', async () => {
    const wrapper = mount({ modelValue: null });
    await pick(wrapper, png('a.png'));
    await pick(wrapper, png('b.png'));

    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test-1');
    expect(emitted(wrapper).map((value) => value.tempUrl)).toEqual(['blob:test-1', 'blob:test-2']);
  });

  it('clears the image but keeps the initial url so the server can remove it', async () => {
    const wrapper = mount();

    await wrapper.find('[data-test-id="iu-remove"]').trigger('click');

    expect(emitted(wrapper)).toEqual([
      {
        file: null,
        tempUrl: '',
        mediaId: null,
        initialUrl: 'https://cdn.test/old.png',
        isChanged: true,
        wasRemoved: true,
      },
    ]);
  });

  it('rejects an invalid file with a toast and emits nothing', async () => {
    const wrapper = mount();

    await pick(wrapper, new File(['x'], 'a.bin', { type: 'application/x-unknown' }));

    expect(messages).toEqual(['File "a.bin" has an invalid file type.']);
    expect(emitted(wrapper)).toEqual([]);
  });

  it('ignores files and clearing while disabled', async () => {
    const wrapper = mount({ disabled: true });

    await wrapper.find('[data-test-id="iu-remove"]').trigger('click');
    await wrapper.trigger('drop', { dataTransfer: { types: ['Files'], files: [png()] } });

    expect(emitted(wrapper)).toEqual([]);
  });

  it('drops a file the same way as picking one', async () => {
    const wrapper = mount();
    const file = png('dropped.png');

    await wrapper.trigger('drop', { dataTransfer: { types: ['Files'], files: [file] } });

    expect(emitted(wrapper)[0]).toMatchObject({ file, fileName: 'dropped.png', wasRemoved: true });
  });

  describe('dropzone', () => {
    const dt = (files: File[], types = ['Files'], items: unknown[] = []) => ({
      dataTransfer: { types, files, items, dropEffect: 'none' },
    });

    it('takes a dropped file like a picked one', async () => {
      const wrapper = mount();
      const file = png('dropped.png');
      await wrapper.trigger('drop', dt([file]));
      expect(emitted(wrapper)).toHaveLength(1);
      expect(emitted(wrapper)[0]?.fileName).toBe('dropped.png');
    });

    it('shows the active state while dragging and clears it on leave', async () => {
      const wrapper = mount();
      await wrapper.trigger('dragenter', dt([]));
      expect(wrapper.attributes('data-drop-state')).toBe('active');
      expect(wrapper.find('[data-slot="drop-overlay"]').exists()).toBe(true);
      await wrapper.trigger('dragleave', dt([]));
      expect(wrapper.attributes('data-drop-state')).toBe('idle');
      expect(wrapper.find('[data-slot="drop-overlay"]').exists()).toBe(false);
    });

    it('shows reject for a type the field does not take', async () => {
      const wrapper = mount();
      await wrapper.trigger(
        'dragenter',
        dt([], ['Files'], [{ kind: 'file', type: 'application/pdf' }])
      );
      expect(wrapper.attributes('data-drop-state')).toBe('reject');
    });

    it('ignores drag and drop when disabled', async () => {
      const wrapper = mount({ disabled: true });
      await wrapper.trigger('dragenter', dt([]));
      expect(wrapper.attributes('data-drop-state')).toBe('idle');
      await wrapper.trigger('drop', dt([png()]));
      expect(emitted(wrapper)).toHaveLength(0);
    });

    it('reports a dropped file that is not allowed and keeps the value', async () => {
      const wrapper = mount();
      await wrapper.trigger('drop', dt([new File(['x'], 'a.pdf', { type: 'application/pdf' })]));
      expect(emitted(wrapper)).toHaveLength(0);
      expect(messages).toHaveLength(1);
    });
  });
});
