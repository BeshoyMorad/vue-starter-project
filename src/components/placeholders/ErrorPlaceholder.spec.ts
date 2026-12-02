import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import ErrorPlaceholder from './ErrorPlaceholder.vue';

const button = (wrapper: ReturnType<typeof mount>) => wrapper.find('button');

describe('ErrorPlaceholder', () => {
  it('shows the default icon and English text without props', () => {
    const wrapper = mount(ErrorPlaceholder);

    expect(wrapper.find('span.hugeicons--alert-02').exists()).toBe(true);
    expect(wrapper.find('img').exists()).toBe(false);
    expect(wrapper.text()).toContain('Failed to load data');
  });

  it('shows a custom icon', () => {
    const wrapper = mount(ErrorPlaceholder, { props: { icon: 'hugeicons--wifi-error-01' } });

    expect(wrapper.find('span.hugeicons--wifi-error-01').exists()).toBe(true);
    expect(wrapper.find('span.hugeicons--alert-02').exists()).toBe(false);
  });

  it('prefers the image over the icon and sets its alt text', () => {
    const wrapper = mount(ErrorPlaceholder, { props: { image: '/e.png', imageAlt: 'خطأ' } });

    expect(wrapper.find('img').attributes('src')).toBe('/e.png');
    expect(wrapper.find('img').attributes('alt')).toBe('خطأ');
    expect(wrapper.find('span.hugeicons--alert-02').exists()).toBe(false);
  });

  it('renders the given title and description', () => {
    const wrapper = mount(ErrorPlaceholder, { props: { title: 'Oops', description: 'Try later' } });

    expect(wrapper.text()).toContain('Oops');
    expect(wrapper.text()).toContain('Try later');
  });

  it('shows the button only with an action and calls it', async () => {
    expect(button(mount(ErrorPlaceholder)).exists()).toBe(false);

    const action = vi.fn();
    const wrapper = mount(ErrorPlaceholder, {
      props: { buttonAction: action, buttonLabel: 'إعادة', testId: 'again' },
    });
    await button(wrapper).trigger('click');

    expect(button(wrapper).text()).toBe('إعادة');
    expect(button(wrapper).attributes('data-test-id')).toBe('again');
    expect(action).toHaveBeenCalledOnce();
  });

  it('merges a class passed by the parent', () => {
    const wrapper = mount(ErrorPlaceholder, { attrs: { class: 'min-h-screen' } });

    expect(wrapper.classes()).toContain('min-h-screen');
  });

  it('as a full page, fills the screen and makes the title the page heading', () => {
    const wrapper = mount(ErrorPlaceholder, { props: { fullPage: true, title: 'Not found' } });

    expect(wrapper.find('h1').text()).toBe('Not found');
    expect(wrapper.classes()).toContain('min-h-screen');
  });

  it('inside a page, keeps the title out of the heading outline', () => {
    const wrapper = mount(ErrorPlaceholder, { props: { title: 'Failed' } });

    expect(wrapper.find('h1').exists()).toBe(false);
    expect(wrapper.classes()).not.toContain('min-h-screen');
  });
});
