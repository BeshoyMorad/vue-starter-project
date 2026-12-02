import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import type { ColumnDef } from '@tanstack/vue-table';
import { flushPromises, type VueWrapper } from '@vue/test-utils';
import { defineComponent } from 'vue';
import i18n, { loadLocaleMessages } from '@/locales';
import { mountWithProviders } from '@/tests/setup';
import Table from './data-table/Table.vue';
import InfiniteScrollTable from './data-table/InfiniteScrollTable.vue';
import BaseInputPassword from './form/input-password/BaseInputPassword.vue';
import ErrorBoundary from './ErrorBoundary.vue';
import StepIndicator from './form/multi-step-form/StepIndicator.vue';
import Dialog from './ui/dialog/Dialog.vue';

// Components take UI text through props with English defaults. These specs pin both halves:
// the default text, and that an override reaches the rendered output.

interface Row {
  id: number;
}
const columns: ColumnDef<Row, unknown>[] = [{ accessorKey: 'id', header: 'Id' }];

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

beforeAll(async () => {
  await loadLocaleMessages('en');
  (i18n.global.locale as { value: string }).value = 'en';
});

afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount());
});

describe.each([
  ['Table', Table],
  ['InfiniteScrollTable', InfiniteScrollTable],
])('%s empty-state labels', (_name, component) => {
  const base = { columns, value: [] as Row[] };

  it('uses the English defaults', () => {
    expect(mount(component, { ...base, isSearchEmpty: true }).text()).toContain(
      'No data matches your current search.'
    );
    expect(mount(component, { ...base, isFilteredEmpty: true }).text()).toContain(
      'No data matches your current filters.'
    );
  });

  it('uses the given labels, keeping defaults for the rest', () => {
    const labels = { noSearchResults: 'لا توجد نتائج للبحث', noResultsTitle: 'لا شيء' };
    const search = mount(component, { ...base, isSearchEmpty: true, labels }).text();
    expect(search).toContain('لا توجد نتائج للبحث');
    expect(search).toContain('لا شيء');

    const filtered = mount(component, { ...base, isFilteredEmpty: true, labels }).text();
    expect(filtered).toContain('No data matches your current filters.');
    expect(filtered).toContain('لا شيء');
  });
});

describe('BaseInputPassword toggle labels', () => {
  const toggle = (wrapper: ReturnType<typeof mount>) => wrapper.find('[data-test-id$="-toggle"]');

  it('defaults to Show and Hide password', async () => {
    const wrapper = mount(BaseInputPassword, { testId: 'pw' });
    expect(toggle(wrapper).attributes('aria-label')).toBe('Show password');
    await toggle(wrapper).trigger('click');
    expect(toggle(wrapper).attributes('aria-label')).toBe('Hide password');
  });

  it('uses the given labels', async () => {
    const wrapper = mount(BaseInputPassword, {
      testId: 'pw',
      showLabel: 'إظهار',
      hideLabel: 'إخفاء',
    });
    expect(toggle(wrapper).attributes('aria-label')).toBe('إظهار');
    await toggle(wrapper).trigger('click');
    expect(toggle(wrapper).attributes('aria-label')).toBe('إخفاء');
  });
});

describe('StepIndicator navigation label', () => {
  const props = {
    testId: 's',
    steps: [{ title: 'One' }],
    currentStep: 0,
    completedSteps: new Set<number>(),
  };

  it('defaults to English and accepts an override', () => {
    expect(mount(StepIndicator, props).find('nav').attributes('aria-label')).toBe('Form steps');
    expect(
      mount(StepIndicator, { ...props, stepsLabel: 'الخطوات' })
        .find('nav')
        .attributes('aria-label')
    ).toBe('الخطوات');
  });
});

describe('Dialog close button label', () => {
  const closeButton = () => document.body.querySelector('[data-test-id="dialog-close-button"]');

  it('defaults to Close and accepts an override', async () => {
    mount(Dialog, { open: true, title: 'T' });
    await flushPromises();
    expect(closeButton()?.getAttribute('aria-label')).toBe('Close');

    mounted.splice(0).forEach((wrapper) => wrapper.unmount());
    mount(Dialog, { open: true, title: 'T', closeLabel: 'إغلاق' });
    await flushPromises();
    expect(closeButton()?.getAttribute('aria-label')).toBe('إغلاق');
  });
});

describe('ErrorBoundary fallback', () => {
  const Broken = defineComponent({
    setup() {
      throw new Error('boom');
    },
  });
  const mountBroken = (props: Record<string, unknown> = {}) => {
    const wrapper = mountWithProviders(ErrorBoundary as never, {
      props,
      slots: { default: Broken },
      global: { plugins: [i18n] },
      attachTo: document.body,
    });
    mounted.push(wrapper as unknown as VueWrapper);
    return wrapper;
  };

  it('shows English text and no picture by default', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const wrapper = mountBroken();
    await flushPromises();

    expect(wrapper.text()).toContain('Something went wrong');
    expect(wrapper.text()).toContain('Try again');
    expect(wrapper.find('img').exists()).toBe(false);
    spy.mockRestore();
  });

  it('uses the given image and retry label', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const wrapper = mountBroken({ image: '/oops.png', retryLabel: 'إعادة المحاولة' });
    await flushPromises();

    expect(wrapper.find('img').attributes('src')).toBe('/oops.png');
    expect(wrapper.text()).toContain('إعادة المحاولة');
    spy.mockRestore();
  });
});
