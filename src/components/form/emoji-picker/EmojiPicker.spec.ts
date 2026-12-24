import { describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import { mount } from '@vue/test-utils';
import EmojiPicker from './EmojiPicker.vue';
import BaseEmojiPicker from './BaseEmojiPicker.vue';

describe('Field.EmojiPicker', () => {
  it('shows the label and the chosen emoji', () => {
    const w = mount(EmojiPicker, { props: { testId: 'ep', label: 'Mood', modelValue: '😀' } });
    expect(w.text()).toContain('Mood');
    expect(w.get('[data-test-id="ep"]').text()).toContain('😀');
  });

  it('passes the choice up as the model and as a select event', async () => {
    const w = mount(EmojiPicker, { props: { testId: 'ep', modelValue: '' } });
    const selection = { emoji: '😢', label: 'crying face', hexcode: '1F622' };
    // The panel lives in a popover; its choice reaches the field through the base control.
    w.getComponent(BaseEmojiPicker).vm.$emit('update:modelValue', selection.emoji);
    w.getComponent(BaseEmojiPicker).vm.$emit('select', selection);
    await nextTick();
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['😢']);
    expect(w.emitted('select')?.[0]).toEqual([selection]);
  });
});
