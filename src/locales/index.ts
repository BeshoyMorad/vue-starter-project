import { createI18n } from 'vue-i18n';
import { FALLBACK_LOCALE, type LocaleCode } from './config';
import { datetimeFormats, numberFormats } from './formats';
import { getStoredLocale, setupLocaleSync } from './utils';
import { loadLocaleFileMessages } from './messages';
import { setupYupLocale } from '@/lib/yup';
import { setFormatDefaults } from '@/utils/format';
import { setToastLabels, type ToastLabels, type ToastVariant } from '@/utils/toast';

export * from './config';
export * from './formats';

const initialLocale = getStoredLocale();

export const i18n = createI18n({
  legacy: false,
  locale: initialLocale,
  fallbackLocale: FALLBACK_LOCALE,
  messages: {},
  datetimeFormats,
  numberFormats,
});

/**
 * Loads a locale message chunk on demand. The active locale is loaded at bootstrap.
 */
export async function loadLocaleMessages(locale: LocaleCode): Promise<void> {
  if (i18n.global.availableLocales.includes(locale)) return;

  const messages = await loadLocaleFileMessages(locale);
  i18n.global.setLocaleMessage(locale, messages);
}

const t = (key: string, values?: Record<string, unknown>) => i18n.global.t(key, values ?? {});

const toastLabels = (): ToastLabels => {
  const label = (variant: ToastVariant) => ({
    title: t(`common.toast.${variant}Title`),
    body: t(`common.toast.${variant}Body`),
  });
  return {
    info: label('info'),
    success: label('success'),
    warn: label('warn'),
    error: label('error'),
  };
};

/**
 * The app's language setup, in one call before mounting:
 * - loads the messages of the stored language (or the browser's, or the default),
 * - keeps the page in sync when the language changes: `<html lang dir>`, dayjs, the saved choice,
 *   and the messages of the new language (loaded on demand),
 * - translates what the kit shows by itself: yup errors, formatter locale, default toast titles.
 *
 * Each of those reads the current language when it runs, so switching language needs no reload.
 */
export async function setupI18n(): Promise<void> {
  await loadLocaleMessages(initialLocale);
  setupLocaleSync(i18n, loadLocaleMessages);

  setupYupLocale(t);
  setFormatDefaults({ locale: () => i18n.global.locale.value });
  setToastLabels(toastLabels);
}

export default i18n;
