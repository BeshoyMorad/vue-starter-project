import { describe, it, expect, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import {
  formatCurrency,
  formatDate,
  formatNumber,
  getFormatDefaults,
  resetFormatDefaults,
  setFormatDefaults,
  toNumber,
} from './index';

afterEach(resetFormatDefaults);

describe('format defaults', () => {
  it('start as en-US, USD and an em dash', () => {
    expect(getFormatDefaults()).toEqual({ locale: 'en-US', fallback: '—', currency: 'USD' });
  });

  it('change the locale, currency and fallback for every formatter', () => {
    setFormatDefaults({ locale: 'de-DE', currency: 'EUR', fallback: 'n/a' });

    expect(formatNumber(1234.5)).toBe('1.234,5');
    expect(formatCurrency(1234.5)).toBe('1.234,50\u00a0€');
    expect(formatDate(null)).toBe('n/a');
  });

  it('a call option still wins over the defaults', () => {
    setFormatDefaults({ locale: 'de-DE' });

    expect(formatNumber(1234.5, { locale: 'en-US' })).toBe('1,234.5');
    expect(formatNumber(null, { fallback: '' })).toBe('');
  });
});

describe('format defaults that follow the app language', () => {
  it('read a function on every call', () => {
    let language = 'en-US';
    setFormatDefaults({ locale: () => language });
    expect(formatNumber(1234.5)).toBe('1,234.5');

    language = 'de-DE';
    expect(formatNumber(1234.5)).toBe('1.234,5');
  });

  it('re-render a template when the function reads a reactive value (vue-i18n locale)', async () => {
    const locale = ref('en-US');
    setFormatDefaults({ locale: () => locale.value });
    const Price = defineComponent({ setup: () => () => h('p', formatNumber(1234.5)) });
    const wrapper = mount(Price);
    expect(wrapper.text()).toBe('1,234.5');

    locale.value = 'de-DE';
    await nextTick();

    expect(wrapper.text()).toBe('1.234,5');
  });
});

describe('toNumber', () => {
  it.each([
    [5, 5],
    ['1.5', 1.5],
    [' 7 ', 7],
    ['', null],
    ['  ', null],
    ['abc', null],
    [Number.NaN, null],
    [Number.POSITIVE_INFINITY, null],
    [null, null],
    [undefined, null],
    [{}, null],
  ])('%j gives %j', (input, expected) => {
    expect(toNumber(input)).toBe(expected);
  });
});
