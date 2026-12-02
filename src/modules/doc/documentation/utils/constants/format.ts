import type { DocSection } from '@/modules/doc/shared/types';

export const UTILS_FORMAT_SECTIONS: DocSection[] = [
  {
    title: 'format: defaults and the intl escape hatch',
    description:
      'src/utils/format/ has one file per category (currency, number, decimal, date, duration, fileSize, list, phone, text) and one barrel; its index.ts lists every formatter with an example: import everything from @/utils/format. Every function accepts null, undefined, blank or invalid input and returns the fallback (an em dash) instead of "NaN" or "null", so API values go straight in. Numeric strings are read as numbers. Everything follows the locale: names, word order, digits (ar-EG writes ٠-٩), decimal mark and grouping (de: 1.234,5; hi-IN: 12,34,567). A malformed locale tag falls back to the default instead of throwing in a render.',
    howToUse:
      'Rule: no inline formatting in components or columns (no toFixed, no toLocaleString, no manual dayjs). Every function takes { locale, fallback } and the common named options. For anything else, pass `intl`: it goes straight to Intl.NumberFormat or Intl.DateTimeFormat and wins over the named options, so nothing Intl can do is out of reach. The default locale follows the app language (setupI18n sets it with setFormatDefaults({ locale: () => i18n.global.locale.value })). Call setFormatDefaults yourself only to change the currency or fallback, or in an app without setupI18n.',
    code: `import { setFormatDefaults, formatNumber, formatDate } from '@/utils/format';

// Done by setupI18n: formatters follow the app language, and templates re-render on a switch
setFormatDefaults({ locale: () => i18n.global.locale.value });
// Your own defaults
setFormatDefaults({ currency: 'EGP', fallback: '-' });

formatNumber(5, { intl: { minimumIntegerDigits: 3 } });   // '٠٠٥'
formatDate(date, { intl: { dateStyle: 'full', timeZone: 'Asia/Dubai' } });
formatDate('2024-03-05T10:00:00Z', { mode: 'month' });    // 'مارس ٢٠٢٤'
formatNumber(1234.5, { intl: { numberingSystem: 'latn' } }); // '1,234.5'  (keep 0-9)
formatNumber(null);                                       // '-'
formatNumber(null, { fallback: 'n/a' });                  // 'n/a'`,
    header: 'format',
  },
  {
    title: 'format: currency, number, percentage, units, ordinals',
    description:
      'formatCurrency (display: symbol, code or name; compact; sign: accounting; signDisplay), formatNumber (grouping, compact, compactDisplay, significant digits, signDisplay, unit and unitDisplay), formatCompactNumber (1.2M), formatPercentage (whole percentage by default, ratio: true for 0.25), formatUnit (any Intl unit: 5 km, 30°C, 2 GB) and formatOrdinal (1st, 2nd in English; the plain number in other languages).',
    howToUse:
      'Pick the helper by what the user reads. Measurements are formatNumber with a unit, not string concatenation. Use maximumFractionDigits for money that needs fewer digits.',
    code: `import {
  formatCurrency, formatNumber, formatCompactNumber, formatPercentage,
} from '@/utils/format';

formatCurrency(1234.5);                                  // '$1,234.50'
formatCurrency(10, { currency: 'EGP', locale: 'ar-EG' });
formatCurrency(-5, { sign: 'accounting' });              // '($5.00)'
formatCurrency(1_500_000, { compact: true });            // '$1.5M'
formatNumber(50, { unit: 'kilometer-per-hour' });        // '50 km/h'
formatNumber('1234567.891', { maximumFractionDigits: 1 }); // '1,234,567.9'
formatCompactNumber(1_234_567);                          // '1.2M'
formatPercentage(12.5);                                  // '12.5%'
formatUnit(5, 'kilometer');                              // '5 km'
formatUnit(2, 'gigabyte', { unitDisplay: 'long' });      // '2 gigabytes'
formatOrdinal(22);                                       // '22nd'
formatPercentage(0.256, { ratio: true });                // '25.6%'`,
    header: 'format',
  },
  {
    title: 'format: dates, time, ranges, relative time, duration',
    description:
      'formatDate(value, { mode, pattern, intl, numberingSystem, skipConvert }) with modes date, datetime, month, time and apiDate. English locales get the house style (05 Mar, 2024); other locales get the same fields in their own order and words. apiDate is always 2024-03-05 with 0-9. pattern is a dayjs-style pattern (YYYY YY MMMM MMM MM M DD D dddd ddd HH H hh h mm m ss s A a, and [text]) whose month names, weekday names, AM/PM and digits come from the locale; intl is Intl.DateTimeFormat options (calendar, time zone, dateStyle) and wins over pattern, and pattern over mode. convertToLocalDate treats a string without a trailing Z as UTC, because the backend sends UTC without the suffix. A Date or a timestamp is already an exact moment and is not converted. Also formatTime, formatDateRange, formatRelativeTime ("3 hours ago", "yesterday") and formatDuration (clock, short, long, narrow).',
    howToUse:
      'Use formatDate for everything the user reads and mode "apiDate" when you send a date back to the backend. Pass skipConvert: true only when the value is already a local date string (for example one picked in a DatePicker). Use formatRelativeTime for feeds and activity lists, with a tooltip holding the exact date.',
    code: `import {
  formatDate, formatTime, formatDateRange, formatRelativeTime, formatDuration,
} from '@/utils/format';

formatDate(user.createdAt);                               // '05 Mar, 2024'
formatDate(user.createdAt, { mode: 'datetime' });         // '05 Mar 2024, 02:30 pm'
formatDate(user.createdAt, { pattern: 'dddd, D MMMM', locale: 'de-DE' }); // 'Dienstag, 5. März'
formatDate(user.createdAt, { locale: 'ar-EG', numberingSystem: 'latn' });  // Arabic words, 0-9
formatDate(user.createdAt, { intl: { dateStyle: 'long' }, locale: 'de-DE' });
formatDate(pickedDate, { mode: 'apiDate', skipConvert: true });
formatTime(user.createdAt, { hour12: false, timeZone: 'UTC' }); // '10:30'
formatDateRange(from, to);                                // 'Mar 5 – 9, 2024'
formatRelativeTime(post.createdAt);                       // '3 hours ago'
formatRelativeTime(post.createdAt, { numeric: 'always' });
formatDuration(3723);                                     // '1 hr 2 min 3 sec'
formatDuration(3723, { style: 'clock' });                 // '1:02:03'
formatDuration(65_000, { inputUnit: 'millisecond', maxParts: 1 });`,
    header: 'format',
  },
  {
    title: 'format: file size, list, phone, text, small decimals',
    description:
      'formatFileSize(bytes, { decimals, binary, units, separator, trimZeros, localized }) returns "1.50 MB" or "1.43 MiB"; other locales get their own digits and unit names (de: 1,50 MB, ar-EG: ١٫٥٠ كيلوبايت). formatList(items, { type, style, max, moreLabel }). truncate keeps the start and end of an id, ellipsize keeps the start of a long text, formatStatus and formatPascalCase make enums readable, formatCase writes title, sentence, upper or lower case with the locale rules, formatInitials gives avatar letters, formatMask hides most of a sensitive value, and formatPhone writes a stored +E.164 number for people (international or national) or for links (e164, tel: uri). formatSubscriptZeros shortens tiny prices (0.00000123 becomes 0.0₅123) and formatSubscriptZeros also takes locale and numberingSystem. toPlainDecimalString expands "1e-7" to "0.0000001" and is for machine values, so it is not localized.',
    howToUse:
      'Pass your own units for another language: formatFileSize(n, { units: ["بايت", "ك.ب", "م.ب"] }). Use truncate when the full value is available through a copy button or tooltip. Do not translate enums with formatStatus: if a status needs i18n, map it to a t() key. The decimal helpers return strings, so do not do maths on the result.',
    code: `import {
  formatFileSize, formatList, truncate, ellipsize, formatStatus,
  formatCase, formatInitials, formatMask, formatPhone,
  formatSubscriptZeros, toPlainDecimalString,
} from '@/utils/format';

formatFileSize(1_500_000);                          // '1.50 MB'
formatFileSize(1500, { trimZeros: true });          // '1.5 KB'
formatList(['a', 'b', 'c', 'd'], { max: 2 });       // 'a, b, and +2'
formatList(['a', 'b'], { type: 'disjunction' });    // 'a or b'
truncate('0x1234567890abcdef', 6, 4);               // '0x1234...cdef'
ellipsize('The quick brown fox', 10);               // 'The quick…'
formatStatus('HELD_BY_SUPER_ADMIN');                // 'Held By Super Admin'
formatCase('hello WORLD', 'sentence');              // 'Hello world'
formatInitials('Ann Marie Lee');                    // 'AL'
formatMask('4111111111111111');                     // '••••••••••••1111'
formatPhone('+14155552671');                        // '+1 415 555 2671'
formatPhone('+14155552671', { style: 'national' }); // '(415) 555-2671'
formatSubscriptZeros(0.00000123);                   // '0.0₅123'
toPlainDecimalString('1.5e-5');                     // '0.000015'`,
    header: 'format',
  },
];
