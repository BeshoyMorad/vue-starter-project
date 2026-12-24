import { afterEach, describe, expect, it } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import ConfirmSwitch from './ConfirmSwitch.vue';
import type { ConfirmSwitchProps } from './types';

const mounted: VueWrapper[] = [];

const setup = (props: Partial<ConfirmSwitchProps> & { modelValue?: boolean } = {}) => {
  const wrapper = mount(ConfirmSwitch, {
    props: {
      testId: 'active',
      modelValue: false,
      'onUpdate:modelValue': (value: boolean) => wrapper.setProps({ modelValue: value }),
      ...props,
    },
    attachTo: document.body,
  });
  mounted.push(wrapper);
  return wrapper;
};

const click = (testId: string) =>
  (document.querySelector(`[data-test-id="${testId}"]`) as HTMLElement).click();
const dialogOpen = () =>
  document.querySelector('[data-test-id="active-dialog-confirm-button"]') !== null;
const switchState = () => document.querySelector('[role="switch"]')?.getAttribute('data-state');

afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount());
  document.body.innerHTML = '';
});

const deferred = () => {
  let resolve!: () => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

describe('ConfirmSwitch', () => {
  it('asks first: a click opens the dialog and the switch does not change yet', async () => {
    setup();
    click('active');
    await flushPromises();
    expect(dialogOpen()).toBe(true);
    expect(switchState()).toBe('unchecked');
  });

  it('changes the switch when the dialog is confirmed, and emits confirm with the new value', async () => {
    const wrapper = setup();
    click('active');
    await flushPromises();
    click('active-dialog-confirm-button');
    await flushPromises();

    expect(wrapper.props('modelValue')).toBe(true);
    expect(switchState()).toBe('checked');
    expect(wrapper.emitted('confirm')).toEqual([[true]]);
    expect(dialogOpen()).toBe(false);
  });

  it('keeps the value when the dialog is cancelled', async () => {
    const wrapper = setup({ modelValue: true });
    click('active');
    await flushPromises();
    click('active-dialog-cancel-button');
    await flushPromises();

    expect(wrapper.props('modelValue')).toBe(true);
    expect(wrapper.emitted('cancel')).toHaveLength(1);
    expect(wrapper.emitted('confirm')).toBeUndefined();
  });

  it('waits for the action: loading while it runs, the switch changes when it resolves', async () => {
    const action = deferred();
    const seen: boolean[] = [];
    const wrapper = setup({
      confirmAction: (next) => {
        seen.push(next);
        return action.promise;
      },
    });
    click('active');
    await flushPromises();
    click('active-dialog-confirm-button');
    await flushPromises();

    expect(seen).toEqual([true]);
    expect(switchState()).toBe('unchecked');
    expect(
      document
        .querySelector('[data-test-id="active-dialog-confirm-button"]')
        ?.getAttribute('aria-busy')
    ).toBe('true');

    action.resolve();
    await flushPromises();
    expect(wrapper.props('modelValue')).toBe(true);
    expect(dialogOpen()).toBe(false);
  });

  it('keeps the value, closes the dialog and emits error when the action fails', async () => {
    const failure = new Error('server said no');
    const wrapper = setup({ confirmAction: () => Promise.reject(failure) });
    click('active');
    await flushPromises();
    click('active-dialog-confirm-button');
    await flushPromises();

    expect(wrapper.props('modelValue')).toBe(false);
    expect(switchState()).toBe('unchecked');
    expect(wrapper.emitted('error')).toEqual([[failure]]);
    expect(wrapper.emitted('confirm')).toBeUndefined();
    expect(dialogOpen()).toBe(false);
  });

  it('shows the dialog for the value it is going to: on and off can differ', async () => {
    setup({
      modelValue: true,
      confirmOn: { title: 'Enable?' },
      confirmOff: {
        title: 'Disable this account?',
        confirmLabel: 'Disable',
        confirmVariant: 'danger',
      },
    });
    click('active');
    await flushPromises();
    expect(document.body.textContent).toContain('Disable this account?');
    expect(document.body.textContent).not.toContain('Enable?');
    expect(
      document.querySelector('[data-test-id="active-dialog-confirm-button"]')?.textContent
    ).toContain('Disable');
  });

  it('does nothing when disabled', async () => {
    setup({ disabled: true });
    click('active');
    await flushPromises();
    expect(dialogOpen()).toBe(false);
  });

  it('names the switch with its label', () => {
    setup({ label: 'Active' });
    expect(document.querySelector('label')?.textContent?.trim()).toBe('Active');
    expect(document.querySelector('label')?.getAttribute('for')).toBe(
      document.querySelector('[role="switch"]')?.id
    );
  });
});
