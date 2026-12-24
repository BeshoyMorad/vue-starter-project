import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { VueWrapper } from '@vue/test-utils';
import i18n, { loadLocaleMessages } from '@/locales';
import type { MediaValue } from '@/types/media';
import { mountWithProviders } from '@/tests/setup';
import BaseFileUpload from './BaseFileUpload.vue';

// Behavior of the multiple-file field: picking and dropping files, limits and the drag state.

const messages = vi.hoisted<string[]>(() => []);
vi.mock('vue-sonner', () => {
  const capture = (content: { props?: { body?: string; title?: string } }) =>
    messages.push(content.props?.body || content.props?.title || '');
  return { toast: { info: capture, success: capture, warning: capture, error: capture } };
});

const pdf = (name = 'a.pdf') => new File(['x'], name, { type: 'application/pdf' });
const mounted: VueWrapper[] = [];
const mount = (props: Record<string, unknown> = {}) => {
  const wrapper = mountWithProviders(BaseFileUpload as never, {
    props: { testId: 'fu', modelValue: [], allowedTypes: ['application/pdf'], ...props },
    global: { plugins: [i18n] },
    attachTo: document.body,
  });
  mounted.push(wrapper as unknown as VueWrapper);
  return wrapper;
};
const emitted = (wrapper: ReturnType<typeof mount>) =>
  (wrapper.emitted('update:modelValue')?.at(-1)?.[0] ?? []) as MediaValue[];
const dt = (files: File[], items: unknown[] = []) => ({
  dataTransfer: { types: ['Files'], files, items, dropEffect: 'none' },
});

beforeEach(async () => {
  URL.createObjectURL = vi.fn(() => 'blob:x');
  URL.revokeObjectURL = vi.fn();
  await loadLocaleMessages('en');
  (i18n.global.locale as { value: string }).value = 'en';
});

afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount());
  messages.length = 0;
});

describe('BaseFileUpload dropzone', () => {
  it('adds every dropped file that is valid', async () => {
    const wrapper = mount();
    await wrapper.trigger('drop', dt([pdf('a.pdf'), pdf('b.pdf')]));
    expect(emitted(wrapper).map((m) => m.fileName)).toEqual(['a.pdf', 'b.pdf']);
  });

  it('drops invalid files with a message and keeps the valid ones', async () => {
    const wrapper = mount();
    await wrapper.trigger(
      'drop',
      dt([pdf(), new File(['x'], 'b.exe', { type: 'application/x-msdownload' })])
    );
    expect(emitted(wrapper).map((m) => m.fileName)).toEqual(['a.pdf']);
    expect(messages).toHaveLength(1);
  });

  it('stops at maxFiles and says how many fit', async () => {
    const wrapper = mount({ maxFiles: 1 });
    await wrapper.trigger('drop', dt([pdf('a.pdf'), pdf('b.pdf')]));
    expect(emitted(wrapper)).toHaveLength(1);
    expect(messages).toHaveLength(1);
  });

  it('shows the drag state, as rejected once the field is full', async () => {
    const wrapper = mount({ maxFiles: 1 });
    await wrapper.trigger('dragenter', dt([]));
    expect(wrapper.attributes('data-drop-state')).toBe('active');
    await wrapper.trigger('dragleave', dt([]));
    await wrapper.trigger('drop', dt([pdf()]));
    await wrapper.trigger('dragenter', dt([]));
    expect(wrapper.attributes('data-drop-state')).toBe('reject');
  });

  it('ignores a drop when disabled', async () => {
    const wrapper = mount({ disabled: true });
    await wrapper.trigger('drop', dt([pdf()]));
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });
});
