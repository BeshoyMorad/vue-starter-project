/* eslint-disable vue/one-component-per-file -- each helper mounts its own small host component */
import { describe, it, expect, beforeAll } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent, h, ref, type Component } from 'vue';
import { useForm } from 'vee-validate';
import * as yup from 'yup';
import { Field } from '@/components/form';

// Every field, in the three ways a page binds it: `name` in a form, `v-model` alone, and both.

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

interface FieldCase {
  field: Component;
  props?: Record<string, unknown>;
  schema: yup.AnySchema;
  /** What an untouched field holds: what the user sees, never `undefined` for a toggle or list. */
  empty: unknown;
  /** Changes the value the way a user does. */
  act: (w: VueWrapper) => Promise<void>;
  /** The value after `act`. */
  typed: unknown;
  /** A value set from code (the form or the parent's `v-model`). */
  pushed: unknown;
  /** What the control shows, to compare with `pushed`. */
  shown: (w: VueWrapper) => unknown;
  shownPushed: unknown;
}

const options = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
];
const inputValue = (w: VueWrapper) => (w.find('input').element as HTMLInputElement).value;
const typeInto = (text: string) => async (w: VueWrapper) => w.find('input').setValue(text);
const states = (role: string) => (w: VueWrapper) =>
  w.findAll(`[role="${role}"]`).map((el) => el.attributes('data-state'));

const cases: Record<string, FieldCase> = {
  Text: {
    field: Field.Text,
    schema: yup.string().required(),
    empty: undefined,
    act: typeInto('hello'),
    typed: 'hello',
    pushed: 'pushed',
    shown: inputValue,
    shownPushed: 'pushed',
  },
  Password: {
    field: Field.Password,
    schema: yup.string().required(),
    empty: undefined,
    act: typeInto('secret'),
    typed: 'secret',
    pushed: 'pushed',
    shown: inputValue,
    shownPushed: 'pushed',
  },
  Textarea: {
    field: Field.Textarea,
    schema: yup.string().required(),
    empty: undefined,
    act: async (w) => w.find('textarea').setValue('long'),
    typed: 'long',
    pushed: 'pushed',
    shown: (w) => (w.find('textarea').element as HTMLTextAreaElement).value,
    shownPushed: 'pushed',
  },
  Number: {
    field: Field.Number,
    schema: yup.number().required(),
    empty: undefined,
    act: async (w) => {
      await w.find('input').setValue('42');
      await w.find('input').trigger('blur');
    },
    typed: 42,
    pushed: 7,
    shown: inputValue,
    shownPushed: '7',
  },
  Checkbox: {
    field: Field.Checkbox,
    props: { label: 'Agree' },
    schema: yup.boolean().oneOf([true]).required(),
    empty: false,
    act: async (w) => w.find('[role="checkbox"]').trigger('click'),
    typed: true,
    pushed: true,
    shown: states('checkbox'),
    shownPushed: ['checked'],
  },
  Switch: {
    field: Field.Switch,
    props: { label: 'On' },
    schema: yup.boolean().required(),
    empty: false,
    act: async (w) => w.find('[role="switch"]').trigger('click'),
    typed: true,
    pushed: true,
    shown: states('switch'),
    shownPushed: ['checked'],
  },
  Slider: {
    field: Field.Slider,
    props: { label: 'Volume' },
    schema: yup.number().required(),
    empty: 0,
    act: async (w) => w.find('[role="slider"]').trigger('keydown', { key: 'ArrowRight' }),
    typed: 1,
    pushed: 40,
    shown: (w) => w.find('[role="slider"]').attributes('aria-valuenow'),
    shownPushed: '40',
  },
  CheckboxGroup: {
    field: Field.CheckboxGroup,
    props: { options },
    schema: yup.array().of(yup.string()).min(1).required(),
    empty: [],
    act: async (w) => w.findAll('[role="checkbox"]')[1]?.trigger('click'),
    typed: ['b'],
    pushed: ['a'],
    shown: states('checkbox'),
    shownPushed: ['checked', 'unchecked'],
  },
  RadioGroup: {
    field: Field.RadioGroup,
    props: { options },
    schema: yup.string().required(),
    empty: undefined,
    act: async (w) => w.findAll('[role="radio"]')[1]?.trigger('click'),
    typed: 'b',
    pushed: 'a',
    shown: states('radio'),
    shownPushed: ['checked', 'unchecked'],
  },
  Otp: {
    field: Field.Otp,
    props: { length: 4 },
    schema: yup.string().length(4).required(),
    empty: '',
    act: typeInto('1234'),
    typed: '1234',
    pushed: '9876',
    shown: inputValue,
    shownPushed: '9876',
  },
  Phone: {
    field: Field.Phone,
    schema: yup.string().required(),
    empty: '',
    act: typeInto('5551234567'),
    typed: '+15551234567',
    pushed: '+201001234567',
    shown: inputValue,
    shownPushed: '1001234567',
  },
  TagsInput: {
    field: Field.TagsInput,
    schema: yup.array().of(yup.string()).min(1).required(),
    empty: [],
    act: async (w) => {
      await w.find('input').setValue('vue');
      await w.find('input').trigger('keydown', { key: 'Enter' });
    },
    typed: ['vue'],
    pushed: ['x', 'y'],
    shown: (w) => w.text(),
    shownPushed: 'xy',
  },
  Color: {
    field: Field.Color,
    schema: yup.string().required(),
    // The field's default colour is what the user sees, so it is also the form's value.
    empty: '#3b82f6',
    act: async (w) => {
      await w.find('input').setValue('#ff0000');
      await w.find('input').trigger('change');
    },
    typed: '#ff0000',
    pushed: '#00ff00',
    shown: inputValue,
    shownPushed: '#00ff00',
  },
};

function mountInForm(c: FieldCase, extra: Record<string, unknown> = {}, initialValues = {}) {
  let form!: ReturnType<typeof useForm>;
  const Host = defineComponent({
    setup() {
      form = useForm({ validationSchema: yup.object({ f: c.schema }), initialValues });
      return () => h(c.field, { name: 'f', testId: 'field', ...c.props, ...extra });
    },
  });
  const wrapper = mount(Host, { attachTo: document.body });
  return { wrapper, form: () => form };
}

function mountWithModel(c: FieldCase, withName: boolean) {
  const model = ref<unknown>(undefined);
  let form: ReturnType<typeof useForm> | undefined;
  const Host = defineComponent({
    setup() {
      if (withName) form = useForm({ validationSchema: yup.object({ f: c.schema }) });
      return () =>
        h(c.field, {
          ...(withName ? { name: 'f' } : {}),
          testId: 'field',
          ...c.props,
          modelValue: model.value,
          'onUpdate:modelValue': (value: unknown) => (model.value = value),
        });
    },
  });
  const wrapper = mount(Host, { attachTo: document.body });
  return { wrapper, model, formValue: () => form?.values.f };
}

describe.each(Object.entries(cases))('Field.%s', (_, c) => {
  it('holds its empty value before the user touches it, and resets to it', async () => {
    const { wrapper, form } = mountInForm(c);
    await flushPromises();
    expect(form().values.f).toEqual(c.empty);

    await c.act(wrapper);
    await flushPromises();
    form().resetForm();
    await flushPromises();
    expect(form().values.f).toEqual(c.empty);
    wrapper.unmount();
  });

  it('writes what the user enters to the form, with the right type, and validates it', async () => {
    const { wrapper, form } = mountInForm(c);
    await c.act(wrapper);
    await flushPromises();
    expect(form().values.f).toEqual(c.typed);
    expect((await form().validate()).valid).toBe(true);
    wrapper.unmount();
  });

  it('shows a value the form sets', async () => {
    const { wrapper, form } = mountInForm(c);
    form().setFieldValue('f', c.pushed);
    await flushPromises();
    expect(c.shown(wrapper)).toEqual(c.shownPushed);
    wrapper.unmount();
  });

  it('starts from the form initial values instead of its own empty value', async () => {
    const { wrapper, form } = mountInForm(c, {}, { f: c.pushed });
    await flushPromises();
    expect(form().values.f).toEqual(c.pushed);
    expect(c.shown(wrapper)).toEqual(c.shownPushed);
    wrapper.unmount();
  });

  it('works with v-model alone', async () => {
    const { wrapper, model } = mountWithModel(c, false);
    await c.act(wrapper);
    await flushPromises();
    expect(model.value).toEqual(c.typed);

    model.value = c.pushed;
    await flushPromises();
    expect(c.shown(wrapper)).toEqual(c.shownPushed);
    wrapper.unmount();
  });

  it('keeps v-model and the form in sync when it has both name and v-model', async () => {
    const { wrapper, model, formValue } = mountWithModel(c, true);
    await c.act(wrapper);
    await flushPromises();
    expect(model.value).toEqual(c.typed);
    expect(formValue()).toEqual(c.typed);

    model.value = c.pushed;
    await flushPromises();
    expect(formValue()).toEqual(c.pushed);
    expect(c.shown(wrapper)).toEqual(c.shownPushed);
    wrapper.unmount();
  });
});

describe('Field in a form', () => {
  it('shows the schema error under the field after a failed submit', async () => {
    const c = cases.Text as FieldCase;
    const { wrapper, form } = mountInForm(c);
    await form().validate();
    await flushPromises();
    expect(wrapper.find('[data-slot="form-message"]').text()).not.toBe('');
    expect(wrapper.find('input').attributes('aria-invalid')).toBe('true');
    wrapper.unmount();
  });

  it('marks a required field with an asterisk and leaves validation to the schema', async () => {
    const { wrapper } = mountInForm(cases.Text as FieldCase, { label: 'Name', required: true });
    await flushPromises();
    expect(wrapper.find('label').text()).toContain('*');
    // A native `required` would make the browser block the submit before the schema runs.
    expect(wrapper.find('input').attributes('required')).toBeUndefined();
    wrapper.unmount();
  });

  it('passes a required boolean that the user left off', async () => {
    const { wrapper, form } = mountInForm(cases.Switch as FieldCase);
    await flushPromises();
    expect((await form().validate()).valid).toBe(true);
    wrapper.unmount();
  });

  it('keeps the DatePicker value empty until a date is chosen, and shows a date the form sets', async () => {
    const { wrapper, form } = mountInForm({
      ...(cases.Text as FieldCase),
      field: Field.DatePicker,
      schema: yup.date().required(),
    });
    await flushPromises();
    expect(form().values.f).toBeNull();
    form().setFieldValue('f', new Date(2024, 0, 15));
    await flushPromises();
    expect(wrapper.text()).toContain('15 Jan, 2024');
    wrapper.unmount();
  });
});
