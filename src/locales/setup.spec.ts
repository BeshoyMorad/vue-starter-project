import { describe, it, expect, vi, afterAll } from 'vitest';
import type { VNode } from 'vue';
import { flushPromises } from '@vue/test-utils';
import { toast } from 'vue-sonner';
import * as yup from 'yup';
import { formatList, resetFormatDefaults } from '@/utils/format';
import { notify } from '@/utils/toast';
import { defaultYupMessages } from '@/lib/yup';
import enYup from './en/yup.json';
import i18n, { setupI18n } from './index';

vi.mock('vue-sonner', () => ({
  toast: { info: vi.fn(), success: vi.fn(), warning: vi.fn(), error: vi.fn() },
}));

afterAll(resetFormatDefaults);

const lastToastTitle = () =>
  ((vi.mocked(toast.success).mock.lastCall?.[0] as VNode).props as { title: string }).title;

const requiredMessage = async () => {
  const result = await yup
    .string()
    .required()
    .label('Name')
    .validate(undefined)
    .catch((err: yup.ValidationError) => err.message);
  return result;
};

// One call, and the three things the kit shows by itself follow the app language.
describe('setupI18n', () => {
  it('translates yup errors, formatter locale and default toast titles, and follows a switch', async () => {
    await setupI18n();
    i18n.global.locale.value = 'en';
    await flushPromises();

    expect(await requiredMessage()).toBe('Name is required');
    notify('success');
    expect(lastToastTitle()).toBe('Success');
    expect(formatList(['a', 'b'])).toBe('a and b');

    i18n.global.locale.value = 'ar';
    // The Arabic messages are loaded on demand when the language changes.
    await vi.waitFor(() => expect(i18n.global.availableLocales).toContain('ar'));

    expect(await requiredMessage()).toBe('Name حقل مطلوب');
    notify('success');
    expect(lastToastTitle()).toBe('نجاح');
    expect(formatList(['أ', 'ب'])).toBe('أ وب');
    expect(document.documentElement.getAttribute('dir')).toBe('rtl');
  });
});

describe('locales/en/yup.json', () => {
  it('is the same text as the English defaults of lib/yup', () => {
    expect(enYup).toEqual(defaultYupMessages);
  });
});
