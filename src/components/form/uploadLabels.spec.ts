import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import type { VueWrapper } from '@vue/test-utils';
import i18n, { loadLocaleMessages } from '@/locales';
import type { MediaValue } from '@/types/media';
import { mountWithProviders } from '@/tests/setup';
import BaseFileUpload from './file-upload/BaseFileUpload.vue';
import BaseImageUpload from './image-upload/BaseImageUpload.vue';
import FileUpload from './file-upload/FileUpload.vue';
import ImageUpload from './image-upload/ImageUpload.vue';
import TextAreaWithMedia from './textarea/TextAreaWithMedia.vue';

// Upload components take their UI text through a `labels` prop with English defaults.

const media = (name: string): MediaValue => ({
  file: null,
  tempUrl: '',
  mediaId: null,
  initialUrl: `https://cdn.test/${name}`,
  isChanged: true,
  wasRemoved: false,
  fileName: name,
});

const mounted: VueWrapper[] = [];
const mount = (component: unknown, props: Record<string, unknown>) => {
  const wrapper = mountWithProviders(component as never, {
    props,
    global: { plugins: [i18n] },
    attachTo: document.body,
  });
  mounted.push(wrapper as unknown as VueWrapper);
  return wrapper;
};

const messages = vi.hoisted<string[]>(() => []);
// Records what each message says instead of showing it.
vi.mock('vue-sonner', () => {
  const capture = (content: { props?: { body?: string; title?: string } }) =>
    messages.push(content.props?.body || content.props?.title || '');
  return { toast: { info: capture, success: capture, warning: capture, error: capture } };
});

beforeAll(async () => {
  await loadLocaleMessages('en');
  (i18n.global.locale as { value: string }).value = 'en';
});

afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount());
  messages.length = 0;
});

const makeFiles = (count: number) =>
  Array.from({ length: count }, (_, i) => new File(['x'], `f${i}.png`, { type: 'image/png' }));

/** The file input is disabled at the limit, so the limit message is reached by dropping files. */
const dropFiles = (wrapper: ReturnType<typeof mount>, count: number) =>
  wrapper.trigger('drop', { dataTransfer: { types: ['Files'], files: makeFiles(count) } });

const pickFiles = async (wrapper: ReturnType<typeof mount>, count: number) => {
  const input = wrapper.find('input[type="file"]');
  Object.defineProperty(input.element, 'files', { value: makeFiles(count), configurable: true });
  await input.trigger('change');
};

describe('BaseFileUpload labels', () => {
  const props = { testId: 'fu', modelValue: [media('a.png')] };

  it('uses English defaults for the preview, the remove button and the limit message', async () => {
    const wrapper = mount(BaseFileUpload, { ...props, maxFiles: 1 });

    expect(wrapper.find('img').attributes('alt')).toBe('File preview');
    expect(wrapper.find('[data-test-id="fu-remove-0"]').attributes('aria-label')).toBe(
      'Remove file'
    );

    await dropFiles(wrapper, 1);
    expect(messages).toEqual(['You can only upload up to 1 files.']);
  });

  it('uses the given labels, including the interpolated messages', async () => {
    const labels = {
      remove: 'حذف',
      preview: 'معاينة',
      maxFiles: 'الحد {max}',
      remainingSlots: 'متبقي {count}',
    };
    const wrapper = mount(BaseFileUpload, { ...props, maxFiles: 2, labels });

    expect(wrapper.find('img').attributes('alt')).toBe('معاينة');
    expect(wrapper.find('[data-test-id="fu-remove-0"]').attributes('aria-label')).toBe('حذف');

    await dropFiles(wrapper, 3);
    expect(messages).toEqual(['متبقي 1']);

    const full = mount(BaseFileUpload, { ...props, maxFiles: 1, labels });
    await dropFiles(full, 1);
    expect(messages).toEqual(['متبقي 1', 'الحد 1']);
  });
});

describe('validation messages reach the toast', () => {
  it('BaseFileUpload uses the given invalidType label', async () => {
    const wrapper = mount(BaseFileUpload, {
      testId: 'fu',
      labels: { invalidType: 'نوع غير مقبول {name}' },
    });
    const bad = new File(['x'], 'a.bin', { type: 'application/x-unknown' });
    await wrapper.trigger('drop', { dataTransfer: { types: ['Files'], files: [bad] } });
    expect(messages).toEqual(['نوع غير مقبول a.bin']);
  });
});

describe('BaseImageUpload validation messages', () => {
  it('uses the given invalidType label', async () => {
    const wrapper = mount(BaseImageUpload, {
      testId: 'iu',
      labels: { invalidType: 'نوع غير مقبول {name}' },
    });
    const bad = new File(['x'], 'a.bin', { type: 'application/x-unknown' });
    await wrapper.trigger('drop', { dataTransfer: { types: ['Files'], files: [bad] } });
    expect(messages).toEqual(['نوع غير مقبول a.bin']);
  });
});

describe('BaseFileUpload rows', () => {
  it('marks a server file as removed when its remove button is clicked', async () => {
    const wrapper = mount(BaseFileUpload, { testId: 'fu', modelValue: [media('a.png')] });
    expect(wrapper.find('[data-test-id="fu-item-0"]').exists()).toBe(true);

    await wrapper.find('[data-test-id="fu-remove-0"]').trigger('click');

    const [value] = wrapper.emitted('update:modelValue')?.[0] as [MediaValue[]];
    expect(value[0]).toMatchObject({ initialUrl: 'https://cdn.test/a.png', wasRemoved: true });
    expect(wrapper.find('[data-test-id="fu-item-0"]').exists()).toBe(false);
  });

  it('does not remove while disabled', async () => {
    const wrapper = mount(BaseFileUpload, {
      testId: 'fu',
      disabled: true,
      modelValue: [media('a.png')],
    });
    await wrapper.find('[data-test-id="fu-remove-0"]').trigger('click');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });
});

describe('BaseImageUpload labels', () => {
  const props = { testId: 'iu', modelValue: media('a.png'), sizePreset: 'avatar' };

  it('uses English defaults', () => {
    const wrapper = mount(BaseImageUpload, props);
    expect(wrapper.find('img').attributes('alt')).toBe('Upload preview');
    expect(wrapper.find('[aria-label="Remove image"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Change');
  });

  it('uses the given labels', () => {
    const wrapper = mount(BaseImageUpload, {
      ...props,
      labels: { preview: 'معاينة', remove: 'حذف', change: 'تغيير' },
    });
    expect(wrapper.find('img').attributes('alt')).toBe('معاينة');
    expect(wrapper.find('[aria-label="حذف"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('تغيير');
    expect(wrapper.text()).not.toContain('Change');
  });
});

describe('TextAreaWithMedia labels', () => {
  const props = { textAreaName: 'text', mediaName: 'media' };

  it('uses English defaults for the limit message', async () => {
    await pickFiles(mount(TextAreaWithMedia, props), 6);
    expect(messages).toEqual(['Only 5 more file(s) can be added.']);
  });

  it('names the icon-only attach button', () => {
    expect(mount(TextAreaWithMedia, props).find('[aria-label="Attach files"]').exists()).toBe(true);
    const translated = mount(TextAreaWithMedia, { ...props, labels: { attach: 'إرفاق' } });
    expect(translated.find('[aria-label="إرفاق"]').exists()).toBe(true);
  });

  it('uses the given labels', async () => {
    await pickFiles(
      mount(TextAreaWithMedia, { ...props, labels: { remainingSlots: 'متبقي {count}' } }),
      6
    );
    expect(messages).toEqual(['متبقي 5']);
  });
});

describe('wrappers pass labels to the base component', () => {
  const labels = { preview: 'معاينة' };

  it('FileUpload', () => {
    const wrapper = mount(FileUpload, { name: 'files', testId: 'fu', labels });
    expect(wrapper.findComponent(BaseFileUpload).props('labels')).toEqual(labels);
  });

  it('ImageUpload', () => {
    const wrapper = mount(ImageUpload, { name: 'image', testId: 'iu', labels });
    expect(wrapper.findComponent(BaseImageUpload).props('labels')).toEqual(labels);
  });
});
