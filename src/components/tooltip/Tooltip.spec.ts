import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { h } from 'vue';
import Tooltip from './Tooltip.vue';

describe('Tooltip', () => {
  it('makes the trigger element itself the trigger, not a button around it', () => {
    const wrapper = mount(Tooltip, {
      slots: { trigger: () => h('button', { 'aria-label': 'Settings' }), default: 'Settings' },
    });
    expect(wrapper.findAll('button')).toHaveLength(1);
    expect(wrapper.find('button').attributes('data-state')).toBe('closed');
  });
});
