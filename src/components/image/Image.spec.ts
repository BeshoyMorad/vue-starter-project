import { describe, it, expect, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { useDarkTheme } from '@/composables/useDarkTheme';
import Image from './Image.vue';
import { DARK_PLACEHOLDER, LIGHT_PLACEHOLDER } from './placeholder';

const { isDark } = useDarkTheme();

afterEach(() => {
  isDark.value = false;
});

describe('Image', () => {
  it('shows the source when there is one', () => {
    const wrapper = mount(Image, { props: { src: '/a.png', alt: 'A' } });

    expect(wrapper.find('img').attributes('src')).toBe('/a.png');
    expect(wrapper.find('img').attributes('alt')).toBe('A');
  });

  it('shows a built-in placeholder without a source, and needs no image files', () => {
    const src = mount(Image).find('img').attributes('src');

    expect(src).toBe(LIGHT_PLACEHOLDER);
    expect(src).toMatch(/^data:image\/svg\+xml,/);
    expect(src).not.toContain('assets');
  });

  it('uses the dark placeholder in the dark theme and follows theme changes', async () => {
    isDark.value = true;
    const wrapper = mount(Image);
    expect(wrapper.find('img').attributes('src')).toBe(DARK_PLACEHOLDER);

    isDark.value = false;
    await nextTick();
    expect(wrapper.find('img').attributes('src')).toBe(LIGHT_PLACEHOLDER);
  });

  it('falls back when the source fails to load', async () => {
    const wrapper = mount(Image, { props: { src: '/broken.png' } });
    await wrapper.find('img').trigger('error');

    expect(wrapper.find('img').attributes('src')).toBe(LIGHT_PLACEHOLDER);
  });

  it('prefers a custom fallback over the built-in picture', async () => {
    const wrapper = mount(Image, { props: { src: '/broken.png', fallback: '/fallback.png' } });
    await wrapper.find('img').trigger('error');

    expect(wrapper.find('img').attributes('src')).toBe('/fallback.png');
    expect(
      mount(Image, { props: { fallback: '/f.png' } })
        .find('img')
        .attributes('src')
    ).toBe('/f.png');
  });

  it('returns to the new source when src is set again after a failure', async () => {
    const wrapper = mount(Image, { props: { src: '/broken.png' } });
    await wrapper.find('img').trigger('error');
    await wrapper.setProps({ src: '/ok.png' });

    expect(wrapper.find('img').attributes('src')).toBe('/ok.png');
  });
});
