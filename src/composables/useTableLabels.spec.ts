import { describe, it, expect, beforeAll } from 'vitest';
import i18n, { loadLocaleMessages } from '@/locales';
import { defaultTableLabels } from '@/components/data-table/labels';
import { mountWithProviders } from '@/tests/setup';
import { defineComponent } from 'vue';
import { useTableLabels } from './useTableLabels';

// The starter's translated table text: every label the table takes, in both locales.

const labelsIn = (locale: 'en' | 'ar') => {
  (i18n.global.locale as { value: string }).value = locale;
  let labels!: ReturnType<typeof useTableLabels>;
  mountWithProviders(
    defineComponent({
      setup() {
        labels = useTableLabels();
        return () => null;
      },
    }),
    { global: { plugins: [i18n] } }
  );
  return labels.value;
};

beforeAll(async () => {
  await loadLocaleMessages('en');
  await loadLocaleMessages('ar');
});

describe('useTableLabels', () => {
  it('returns every table label in English, matching the component defaults', () => {
    expect(labelsIn('en')).toEqual(defaultTableLabels);
  });

  it('returns Arabic text for every label', () => {
    const labels = labelsIn('ar');
    const keys = Object.keys(defaultTableLabels) as (keyof typeof labels)[];

    for (const key of keys) {
      expect(labels[key], key).not.toBe(defaultTableLabels[key]);
      expect(labels[key], key).not.toMatch(/^common\./);
    }
  });
});
