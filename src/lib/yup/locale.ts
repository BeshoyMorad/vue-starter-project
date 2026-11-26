import { setLocale, type LocaleObject } from 'yup';
import { createYupTranslator, defaultYupMessages, type YupMessages } from '@/lib/yup/messages';
import {
  setYupTranslator,
  yupFieldPath,
  yupParamText,
  yupT,
  type YupMessageParams,
  type YupTranslate,
} from '@/lib/yup/translate';

/** Messages of the helpers in `./methods`, not of a Yup type; they never go to `setLocale`. */
const OWN_MESSAGES = 'methods';

/**
 * Yup's locale object, built from the keys of the English messages: `string.min` becomes
 * `(params) => yupT('yup.string.min', { path, min, ... })`. To translate a new built-in message,
 * add its key to `defaultYupMessages` and to `locales/{en,ar}/yup.json`; nothing else changes.
 */
function buildYupLocale(messages: YupMessages): LocaleObject {
  return Object.fromEntries(
    Object.entries(messages)
      .filter(([type]) => type !== OWN_MESSAGES)
      .map(([type, keys]) => [
        type,
        Object.fromEntries(
          Object.keys(keys).map((key) => [
            key,
            (params: YupMessageParams) =>
              yupT(`yup.${type}.${key}`, {
                ...Object.fromEntries(
                  Object.entries(params).map(([name, value]) => [name, yupParamText(value)])
                ),
                path: yupFieldPath(params),
              }),
          ])
        ),
      ])
  ) as LocaleObject;
}

/**
 * Points Yup's built-in messages, and the helpers in `./methods`, at your i18n library. Pass its
 * `t` function (for vue-i18n: `i18n.global.t`). Each message is resolved when validation runs, so a
 * locale switch applies immediately. Without an argument the English defaults in `./messages` are
 * used, so a project without an i18n library still gets readable messages.
 */
export function setupYupLocale(t: YupTranslate = createYupTranslator(defaultYupMessages)): void {
  setYupTranslator(t);
  setLocale(buildYupLocale(defaultYupMessages));
}
