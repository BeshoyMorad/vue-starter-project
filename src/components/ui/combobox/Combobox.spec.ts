import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { nextTick } from 'vue';
import type { VueWrapper } from '@vue/test-utils';
import i18n, { loadLocaleMessages } from '@/locales';
import { mountWithProviders } from '@/tests/setup';
import Combobox from './Combobox.vue';

// Selection behavior: labels, chips, clearing, and keeping a label after `options` change.

interface Option extends Record<string, unknown> {
  id: number;
  name: string;
}

const options: Option[] = [
  { id: 1, name: 'One' },
  { id: 2, name: 'Two' },
  { id: 3, name: 'Three' },
];

const mounted: VueWrapper[] = [];
const mount = (props: Record<string, unknown> = {}) => {
  const wrapper = mountWithProviders(Combobox as never, {
    props: { testId: 'cb', options, optionLabel: 'name', optionValue: 'id', ...props },
    global: { plugins: [i18n] },
    attachTo: document.body,
  });
  mounted.push(wrapper as unknown as VueWrapper);
  return wrapper;
};

beforeAll(async () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
  await loadLocaleMessages('en');
});

afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount());
});

describe('Combobox selection', () => {
  it('shows the label of the selected option and emits it', () => {
    const wrapper = mount({ modelValue: 2 });

    expect(wrapper.text()).toContain('Two');
    expect(wrapper.emitted('selected')?.at(-1)).toEqual([options[1]]);
  });

  it('shows the placeholder and emits undefined without a selection', () => {
    const wrapper = mount({ placeholder: 'Pick one' });

    expect(wrapper.text()).toContain('Pick one');
    expect(wrapper.emitted('selected')?.at(-1)).toEqual([undefined]);
  });

  it('keeps the label when the selected option leaves `options`', async () => {
    const wrapper = mount({ modelValue: 2 });
    await wrapper.setProps({ options: [options[0]] });

    expect(wrapper.text()).toContain('Two');
  });

  it('falls back to the raw value when the option was never known', () => {
    expect(mount({ modelValue: 99 }).text()).toContain('99');
  });

  it('supports a function as optionValue', () => {
    const wrapper = mount({ modelValue: 'k3', optionValue: (o: Option) => `k${o.id}` });
    expect(wrapper.text()).toContain('Three');
  });
});

describe('Combobox multiple selection', () => {
  it('renders a chip per selected value and removes one on click', async () => {
    const wrapper = mount({ multiple: true, modelValue: [1, 3] });
    expect(wrapper.text()).toContain('One');
    expect(wrapper.text()).toContain('Three');

    await wrapper.find('[aria-label="Remove One"]').trigger('click');
    await nextTick();

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[3]]);
  });

  it('summarizes the selection beyond maxSelectedLabels', () => {
    const wrapper = mount({ multiple: true, modelValue: [1, 2, 3], maxSelectedLabels: 2 });
    expect(wrapper.text()).toContain('3 items selected');
  });

  it('shows the clear button only when there is a value', () => {
    expect(
      mount({ multiple: true, modelValue: [1] })
        .find('[aria-label="Clear selection"]')
        .exists()
    ).toBe(true);
    expect(
      mount({ multiple: true, modelValue: [] }).find('[aria-label="Clear selection"]').exists()
    ).toBe(false);
  });
});
