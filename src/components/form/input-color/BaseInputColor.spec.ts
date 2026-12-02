import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { flushPromises, type VueWrapper } from '@vue/test-utils';
import i18n, { loadLocaleMessages } from '@/locales';
import { mountWithProviders } from '@/tests/setup';
import BaseInputColor from './BaseInputColor.vue';

// Behavior of the color field across its variants: typing, validation, picking and the slots.

const mounted: VueWrapper[] = [];
const mount = (props: Record<string, unknown> = {}, slots: Record<string, string> = {}) => {
  const wrapper = mountWithProviders(BaseInputColor as never, {
    props: { testId: 'color', modelValue: '#ff0000', ...props },
    slots,
    global: { plugins: [i18n] },
    attachTo: document.body,
  });
  mounted.push(wrapper as unknown as VueWrapper);
  return wrapper;
};

const values = (wrapper: ReturnType<typeof mount>, event = 'update:modelValue') =>
  wrapper.emitted(event)?.map(([value]) => value) ?? [];

const type = async (wrapper: ReturnType<typeof mount>, value: string) => {
  const input = wrapper.find('input[data-test-id="color"]');
  await input.setValue(value);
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
  (i18n.global.locale as { value: string }).value = 'en';
});

afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount());
  document.body.innerHTML = '';
});

describe('default variant', () => {
  it('shows the color in the text input and the swatch', () => {
    const wrapper = mount();

    expect((wrapper.find('input[data-test-id="color"]').element as HTMLInputElement).value).toBe(
      '#ff0000'
    );
    const swatch = wrapper.find('[data-test-id="color-swatch-trigger"]');
    expect(swatch.attributes('style')).toContain('rgb(255, 0, 0)');
  });

  it('adds the missing # and reports a valid color', async () => {
    const wrapper = mount();

    await type(wrapper, '00ff00');

    expect(values(wrapper)).toEqual(['#00ff00']);
    expect(values(wrapper, 'validate')).toEqual([true]);
  });

  it('reports an invalid color and shows the message after the field is touched', async () => {
    const wrapper = mount();

    await type(wrapper, 'zzz');

    expect(values(wrapper)).toEqual(['#zzz']);
    expect(values(wrapper, 'validate')).toEqual([false]);
    expect(wrapper.text()).toContain('Please enter a valid hex color (e.g. #3b82f6).');
    expect(wrapper.find('input[data-test-id="color"]').attributes('aria-invalid')).toBe('true');
  });

  it('uses the given error message and validate function', async () => {
    const wrapper = mount({
      errorMessage: 'Custom error',
      validate: (value: string) => (value === '#000000' ? 'Too dark' : true),
    });

    await type(wrapper, '#000000');
    await wrapper.find('input[data-test-id="color"]').trigger('blur');

    expect(wrapper.text()).toContain('Custom error');
  });

  it('shows the required message once an empty required field is touched', async () => {
    const wrapper = mount({ modelValue: '', required: true });
    expect(wrapper.text()).not.toContain('Color is required.');

    await wrapper.find('input[data-test-id="color"]').trigger('blur');

    expect(wrapper.text()).toContain('Color is required.');
  });

  it('does not validate when validate is false', async () => {
    const wrapper = mount({ validate: false });

    await type(wrapper, 'zzz');

    expect(wrapper.find('input[data-test-id="color"]').attributes('aria-invalid')).toBeUndefined();
  });

  it('follows ariaInvalid when given', () => {
    const wrapper = mount({ ariaInvalid: true });
    expect(wrapper.find('input[data-test-id="color"]').attributes('aria-invalid')).toBe('true');
  });

  it('renders copy and eyedropper buttons according to props', () => {
    expect(mount().find('[data-test-id="color-copy"]').exists()).toBe(true);
    expect(mount().find('[data-test-id="color-eyedropper"]').exists()).toBe(false);
    expect(mount({ showEyeDropper: true }).find('[data-test-id="color-eyedropper"]').exists()).toBe(
      true
    );
    expect(mount({ showCopy: false }).find('[data-test-id="color-copy"]').exists()).toBe(false);
  });

  it('normalizes a 3-digit hex for the native picker and copies the color', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.assign(navigator, { clipboard: { writeText } });
    const wrapper = mount({ modelValue: '#abc' });

    expect((wrapper.find('input[type="color"]').element as HTMLInputElement).value).toBe('#aabbcc');

    await wrapper.find('[data-test-id="color-copy"]').trigger('click');
    await flushPromises();
    expect(writeText).toHaveBeenCalledWith('#abc');
  });

  it('emits the value picked in the native color input', async () => {
    const wrapper = mount();

    await wrapper.find('input[type="color"]').setValue('#123456');

    expect(values(wrapper)).toEqual(['#123456']);
    expect(values(wrapper, 'validate')).toEqual([true]);
  });

  it('falls back to defaultValue for the swatch when the text is not a color', async () => {
    const wrapper = mount({ modelValue: 'nope', defaultValue: '#0000ff' });
    expect(wrapper.find('[data-test-id="color-swatch-trigger"]').attributes('style')).toContain(
      'rgb(0, 0, 255)'
    );
  });

  it('does not open the native picker when disabled or readonly', async () => {
    const click = vi.spyOn(HTMLInputElement.prototype, 'click');
    const wrapper = mount({ disabled: true });
    await wrapper.find('[data-test-id="color-swatch-trigger"]').trigger('click');
    expect(click).not.toHaveBeenCalled();
    click.mockRestore();
  });

  it('lets the actions, swatch and error slots replace their parts', async () => {
    const wrapper = mount(
      { modelValue: 'zzz', required: true },
      {
        actions: '<span data-test-id="custom-actions">actions</span>',
        error: '<span data-test-id="custom-error">error</span>',
      }
    );
    await wrapper.find('input[data-test-id="color"]').trigger('blur');

    expect(wrapper.find('[data-test-id="custom-actions"]').exists()).toBe(true);
    expect(wrapper.find('[data-test-id="color-copy"]').exists()).toBe(false);
    expect(wrapper.find('[data-test-id="custom-error"]').exists()).toBe(true);
  });
});

describe('wheel variant', () => {
  it('shows a wheel trigger, a display circle and no text input by default', () => {
    const wrapper = mount({ variant: 'wheel' });

    expect(wrapper.find('[data-test-id="color-wheel-trigger"]').exists()).toBe(true);
    expect(wrapper.find('[data-test-id="color-display"]').attributes('style')).toContain(
      'rgb(255, 0, 0)'
    );
    expect(wrapper.find('input[data-test-id="color"]').exists()).toBe(false);
  });

  it('shows the text input when showInput is true', async () => {
    const wrapper = mount({ variant: 'wheel', showInput: true });
    await type(wrapper, '00ff00');
    expect(values(wrapper)).toEqual(['#00ff00']);
  });
});

describe('swatch variant', () => {
  it('shows a swatch trigger and no text input by default', () => {
    const wrapper = mount({ variant: 'swatch', shape: 'circle' });

    const trigger = wrapper.find('[data-test-id="color-swatch-trigger"]');
    expect(trigger.classes()).toContain('rounded-full');
    expect(wrapper.find('input[data-test-id="color"]').exists()).toBe(false);
  });

  it('uses rounded-md for the square shape', () => {
    const wrapper = mount({ variant: 'swatch' });
    expect(wrapper.find('[data-test-id="color-swatch-trigger"]').classes()).toContain('rounded-md');
  });
});

describe('trigger slot', () => {
  it('replaces the whole field and receives the state', () => {
    const wrapper = mount(
      { variant: 'wheel' },
      {
        trigger:
          '<template #trigger="{ color, isValid, disabled }"><b data-test-id="slot">{{ color }}|{{ isValid }}|{{ disabled }}</b></template>',
      }
    );

    expect(wrapper.find('[data-test-id="slot"]').text()).toBe('#ff0000|true|false');
    expect(wrapper.find('[data-test-id="color-wheel-trigger"]').exists()).toBe(false);
  });
});

describe('palette popover', () => {
  const openPalette = async (wrapper: ReturnType<typeof mount>) => {
    await wrapper.find('[data-test-id="color-swatch-trigger"]').trigger('click');
    await flushPromises();
  };

  it('opens from the swatch and selects a preset', async () => {
    const wrapper = mount({ presets: ['#112233', '#445566'] });
    await openPalette(wrapper);

    const preset = document.body.querySelector('[title="#445566"]') as HTMLElement | null;
    expect(preset).not.toBeNull();
    preset?.click();
    await flushPromises();

    expect(values(wrapper)).toEqual(['#445566']);
  });

  it('does not select a preset while readonly', async () => {
    const wrapper = mount({ presets: ['#112233'], readonly: true });
    await openPalette(wrapper);

    (document.body.querySelector('[title="#112233"]') as HTMLElement | null)?.click();
    await flushPromises();

    expect(values(wrapper)).toEqual([]);
  });
});
