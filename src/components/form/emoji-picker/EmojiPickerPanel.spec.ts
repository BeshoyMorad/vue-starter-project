import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import EmojiPickerPanel from './EmojiPickerPanel.vue';
import BaseEmojiPicker from './BaseEmojiPicker.vue';

vi.mock('./emojiLocales', () => {
  const data = [
    {
      hexcode: '1F600',
      label: 'grinning face',
      unicode: '😀',
      group: 0,
      order: 1,
      tags: ['smile'],
    },
    { hexcode: '1F622', label: 'crying face', unicode: '😢', group: 0, order: 2, tags: ['sad'] },
    {
      hexcode: '1F44B',
      label: 'waving hand',
      unicode: '👋',
      group: 1,
      order: 3,
      tags: ['hello'],
      skins: [{ hexcode: '1F44B-1F3FF', label: 'waving hand: dark skin tone', unicode: '👋🏿' }],
    },
    { hexcode: '1F436', label: 'dog face', unicode: '🐶', group: 3, order: 4 },
  ];
  const loader = () => Promise.resolve({ default: data });
  return { emojiLoaders: { en: loader } };
});

const cells = (w: ReturnType<typeof mount>) =>
  w.findAll('[data-emoji]').map((b) => b.attributes('data-emoji'));
// Matching the emoji in a selector is unreliable in jsdom, so the cell is found by its attribute.
const cell = (w: ReturnType<typeof mount>, emoji: string) =>
  w.findAll('[data-emoji]').find((b) => b.attributes('data-emoji') === emoji)!;
const settled = async (w: ReturnType<typeof mount>) => {
  await flushPromises();
  return w;
};

beforeEach(() => localStorage.clear());

describe('EmojiPickerPanel', () => {
  it('shows a loading state, then the first group', async () => {
    const w = mount(EmojiPickerPanel, { props: { recent: false } });
    expect(w.find('[role="status"]').exists()).toBe(true);
    await settled(w);
    expect(cells(w)).toEqual(['😀', '😢']);
  });

  it('switches category', async () => {
    const w = await settled(mount(EmojiPickerPanel, { props: { recent: false } }));
    await w.find('[data-test-id="emoji-picker-tab-animals"]').trigger('click');
    expect(cells(w)).toEqual(['🐶']);
  });

  it('searches names and tags, and says when nothing matches', async () => {
    const w = await settled(mount(EmojiPickerPanel, { props: { recent: false } }));
    await w.find('input').setValue('hello');
    expect(cells(w)).toEqual(['👋']);
    await w.find('input').setValue('zzz');
    expect(cells(w)).toEqual([]);
    expect(w.text()).toContain('No emojis found');
  });

  it('emits the selection with its name and code', async () => {
    const w = await settled(mount(EmojiPickerPanel, { props: { recent: false } }));
    await cell(w, '😢').trigger('click');
    expect(w.emitted('select')?.[0]).toEqual([
      { emoji: '😢', label: 'crying face', hexcode: '1F622' },
    ]);
  });

  it('applies the skin tone to the grid and emits the change', async () => {
    const w = await settled(mount(EmojiPickerPanel, { props: { recent: false } }));
    await w.find('[data-test-id="emoji-picker-tab-people"]').trigger('click');
    await w.find('[data-test-id="emoji-picker-tone-5"]').trigger('click');
    expect(cells(w)).toEqual(['👋🏿']);
    expect(w.emitted('update:skinTone')?.[0]).toEqual([5]);
  });

  it('remembers chosen emojis and opens on them', async () => {
    const first = await settled(mount(EmojiPickerPanel));
    await cell(first, '😢').trigger('click');
    const again = await settled(mount(EmojiPickerPanel));
    expect(cells(again)).toEqual(['😢']);
    expect(again.find('[data-test-id="emoji-picker-tab-recent"]').exists()).toBe(true);
  });

  it('does not remember when recent is off', async () => {
    const w = await settled(mount(EmojiPickerPanel, { props: { recent: false } }));
    await cell(w, '😢').trigger('click');
    expect(localStorage.getItem('emoji-picker:recent')).toBeNull();
  });

  it('hides excluded emojis and marks the chosen one', async () => {
    const w = await settled(
      mount(EmojiPickerPanel, { props: { recent: false, exclude: ['😀'], modelValue: '😢' } })
    );
    expect(cells(w)).toEqual(['😢']);
    expect(cell(w, '😢').attributes('aria-pressed')).toBe('true');
  });

  it('moves with the arrow keys', async () => {
    const w = await settled(
      mount(EmojiPickerPanel, { props: { recent: false }, attachTo: document.body })
    );
    const buttons = w.findAll('[data-emoji]');
    (buttons[0]!.element as HTMLElement).focus();
    await w
      .find('[role="group"][aria-label="Smileys & emotion"]')
      .trigger('keydown', { key: 'ArrowRight' });
    expect(document.activeElement).toBe(buttons[1]!.element);
    w.unmount();
  });
});

describe('BaseEmojiPicker', () => {
  const mountBase = (props: Record<string, unknown> = {}) =>
    mount(BaseEmojiPicker, {
      props: { testId: 'ep', recent: false, ...props },
      attachTo: document.body,
    });

  it('shows the placeholder, then the chosen emoji', async () => {
    const empty = mountBase();
    expect(empty.get('[data-test-id="ep"]').text()).toContain('Pick an emoji');
    const chosen = mountBase({ modelValue: '😀' });
    expect(chosen.get('[data-test-id="ep"]').text()).toContain('😀');
    empty.unmount();
    chosen.unmount();
  });

  it('clears the emoji with the clear button, only when clearable and editable', async () => {
    const w = mountBase({ modelValue: '😀', clearable: true });
    await w.get('[data-test-id="ep-clear"]').trigger('click');
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['']);
    w.unmount();
    for (const extra of [{ clearable: false }, { disabled: true }, { readonly: true }]) {
      const other = mountBase({ modelValue: '😀', clearable: true, ...extra });
      expect(other.find('[data-test-id="ep-clear"]').exists()).toBe(false);
      other.unmount();
    }
  });

  it('is disabled and read-only without opening', () => {
    const w = mountBase({ readonly: true });
    expect(w.get('[data-test-id="ep"]').attributes('disabled')).toBeDefined();
    w.unmount();
  });
});
