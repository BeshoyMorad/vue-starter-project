import { describe, it, expect, afterEach } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import ConfirmDialog from './ConfirmDialog.vue';

type DialogWrapper = VueWrapper<InstanceType<typeof ConfirmDialog>>;

const mounted: DialogWrapper[] = [];

const mountOpen = () => {
  const wrapper: DialogWrapper = mount(ConfirmDialog, {
    props: {
      testId: 'delete',
      open: true,
      'onUpdate:open': (open?: boolean) => wrapper.setProps({ open }),
    },
    attachTo: document.body,
  });
  mounted.push(wrapper);
  return wrapper;
};

const click = (testId: string) =>
  (document.querySelector(`[data-test-id="${testId}"]`) as HTMLElement).click();

afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount());
});

describe('ConfirmDialog events', () => {
  it('emits cancel once for the Cancel button', async () => {
    const wrapper = mountOpen();
    await flushPromises();

    click('delete-cancel-button');
    await flushPromises();

    expect(wrapper.emitted('cancel')).toHaveLength(1);
    expect(wrapper.props('open')).toBe(false);
  });

  it('emits confirm and no cancel for the Confirm button', async () => {
    const wrapper = mountOpen();
    await flushPromises();

    click('delete-confirm-button');
    await flushPromises();

    expect(wrapper.emitted('confirm')).toHaveLength(1);
    expect(wrapper.emitted('cancel')).toBeUndefined();
  });
});
