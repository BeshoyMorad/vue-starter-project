import { beforeAll, describe, expect, it } from 'vitest';
import { flushPromises, mount as vtuMount } from '@vue/test-utils';
import BaseSlider from './BaseSlider.vue';

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

// Reka positions thumbs from the DOM, so the slider is attached to the document and settled.
const mount = async (component: typeof BaseSlider, options: Record<string, unknown>) => {
  const wrapper = vtuMount(component, { attachTo: document.body, ...options });
  await flushPromises();
  return wrapper;
};

const thumbs = (w: Awaited<ReturnType<typeof mount>>) => w.findAll('[role="slider"]');
// The slider changes the thumb that has focus.
const press = async (w: Awaited<ReturnType<typeof mount>>, index: number, key: string) => {
  await thumbs(w)[index]?.trigger('focus');
  await thumbs(w)[index]?.trigger('keydown', { key });
};

describe('BaseSlider', () => {
  it('is a single slider for a number', async () => {
    const w = await mount(BaseSlider, { props: { testId: 's', modelValue: 20 } });
    expect(thumbs(w)).toHaveLength(1);
    await press(w, 0, 'ArrowRight');
    expect(w.emitted('update:modelValue')?.[0]).toEqual([21]);
  });

  it('is a range for an array, and for `range` without a value', async () => {
    expect(
      thumbs(await mount(BaseSlider, { props: { testId: 's', modelValue: [10, 60] } }))
    ).toHaveLength(2);
    const empty = await mount(BaseSlider, { props: { testId: 's', range: true, min: 5, max: 50 } });
    expect(thumbs(empty).map((t) => t.attributes('aria-valuenow'))).toEqual(['5', '50']);
  });

  it('emits the whole range, keeping the other end', async () => {
    const w = await mount(BaseSlider, { props: { testId: 's', modelValue: [10, 60], step: 5 } });
    await press(w, 1, 'ArrowLeft');
    expect(w.emitted('update:modelValue')?.[0]).toEqual([[10, 55]]);
  });

  it('keeps thumbs minStepsBetweenThumbs apart', async () => {
    const w = await mount(BaseSlider, {
      props: { testId: 's', modelValue: [10, 12], minStepsBetweenThumbs: 2 },
    });
    await press(w, 0, 'ArrowRight');
    expect(w.emitted('update:modelValue')).toBeUndefined();
  });

  it('follows the step and clamps a value outside min and max', async () => {
    const w = await mount(BaseSlider, {
      props: { testId: 's', modelValue: 500, min: 0, max: 100, step: 10 },
    });
    expect(thumbs(w)[0]?.attributes('aria-valuenow')).toBe('100');
    await press(w, 0, 'ArrowLeft');
    expect(w.emitted('update:modelValue')?.[0]).toEqual([90]);
  });

  it('changes nothing when disabled or readonly', async () => {
    for (const flag of [{ disabled: true }, { readonly: true }]) {
      const w = await mount(BaseSlider, { props: { testId: 's', modelValue: 20, ...flag } });
      await press(w, 0, 'ArrowRight');
      expect(w.emitted('update:modelValue')).toBeUndefined();
    }
  });

  it('shows the value, formatted, for one thumb and for a range', async () => {
    const one = await mount(BaseSlider, {
      props: { testId: 's', modelValue: 20, showValue: true, formatValue: (v: number) => `${v}%` },
    });
    expect(one.get('output').text()).toBe('20%');
    const two = await mount(BaseSlider, {
      props: {
        testId: 's',
        modelValue: [10, 60],
        showValue: true,
        formatValue: (v: number) => `$${v}`,
      },
    });
    expect(two.get('output').text()).toBe('$10 – $60');
  });

  it('reads formatted values and thumb names to a screen reader', async () => {
    const w = await mount(BaseSlider, {
      props: { testId: 's', modelValue: [10, 60], formatValue: (v: number) => `${v} USD` },
    });
    expect(thumbs(w).map((t) => t.attributes('aria-valuetext'))).toEqual(['10 USD', '60 USD']);
    expect(thumbs(w).map((t) => t.attributes('aria-label'))).toEqual(['Minimum', 'Maximum']);
  });

  it('draws marks: every step, a list of numbers, or labelled ones', async () => {
    const steps = await mount(BaseSlider, {
      props: { testId: 's', modelValue: 2, min: 0, max: 4, marks: true },
    });
    expect(steps.get('[data-slot="slider-marks"]').text()).toBe('01234');
    const labelled = await mount(BaseSlider, {
      props: {
        testId: 's',
        modelValue: 0,
        marks: [
          { value: 0, label: 'Low' },
          { value: 100, label: 'High' },
        ],
      },
    });
    expect(labelled.get('[data-slot="slider-marks"]').text()).toBe('LowHigh');
    const none = await mount(BaseSlider, {
      props: { testId: 's', modelValue: 0, min: 0, max: 1000, marks: true },
    });
    expect(none.find('[data-slot="slider-marks"]').exists()).toBe(false);
  });

  it('labels only some ticks when there are many, so the labels do not overlap', async () => {
    const w = await mount(BaseSlider, {
      props: { testId: 's', modelValue: 0, min: 0, max: 1000, step: 50, marks: true },
    });
    const marks = w.get('[data-slot="slider-marks"]');
    expect(marks.element.children).toHaveLength(21);
    expect(marks.text()).toBe('02004006008001000');
  });

  it('passes the orientation and direction to the control', async () => {
    const w = await mount(BaseSlider, {
      props: { testId: 's', modelValue: 20, orientation: 'vertical', dir: 'rtl' },
    });
    expect(w.get('[data-slot="slider"]').attributes('data-orientation')).toBe('vertical');
    expect(w.get('[data-slot="slider"]').attributes('dir')).toBe('rtl');
  });

  it('takes the test id and marks invalid', async () => {
    const w = await mount(BaseSlider, {
      props: { testId: 'volume', modelValue: 20 },
      attrs: { 'aria-invalid': 'true' },
    });
    expect(w.find('[data-test-id="volume"]').exists()).toBe(true);
    expect(w.get('[data-slot="slider"]').attributes('aria-invalid')).toBe('true');
  });
});
