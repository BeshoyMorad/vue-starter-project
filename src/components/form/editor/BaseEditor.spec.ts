import { describe, it, expect, vi, afterEach } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import BaseEditor from './BaseEditor.vue';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('BaseEditor', () => {
  // StarterKit v3 already brings Link and Underline; registering them again makes Tiptap warn
  // and drops the second copy's options (the link classes and target).
  it('registers each extension once and applies the link options', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mount(BaseEditor, {
      props: { testId: 'ed', modelValue: '<p><a href="https://example.com">site</a></p>' },
      attachTo: document.body,
    });
    await flushPromises();

    expect(warn.mock.calls.flat().join(' ')).not.toMatch(/Duplicate extension/i);
    const link = wrapper.find('a');
    expect(link.attributes('target')).toBe('_blank');
    expect(link.attributes('rel')).toBe('noopener noreferrer');
    wrapper.unmount();
  });
});
