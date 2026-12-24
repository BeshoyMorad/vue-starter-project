import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import BaseCheckbox from './BaseCheckbox.vue';
import BaseSwitch from '../switch/BaseSwitch.vue';

// `inline-flex` sat on the text baseline, so the box jumped when it toggled. The row stays `flex`.
describe.each([
  ['BaseCheckbox', BaseCheckbox],
  ['BaseSwitch', BaseSwitch],
])('%s row', (_name, component) => {
  it('is a block-level flex row, never inline-flex', () => {
    const row = mount(component, { props: { testId: 'row', label: 'Label' } }).element;
    expect(row.classList.contains('flex')).toBe(true);
    expect(row.classList.contains('inline-flex')).toBe(false);
  });
});
