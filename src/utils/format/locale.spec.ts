import { describe, it, expect, afterEach } from 'vitest';
import {
  formatCompactNumber,
  formatCurrency,
  formatDate,
  formatDuration,
  formatFileSize,
  formatNumber,
  formatPercentage,
  formatSubscriptZeros,
  resetFormatDefaults,
  resolveLocale,
  setFormatDefaults,
} from './index';

// Dates and numbers follow the locale: names, order, digits, decimal marks, grouping.

afterEach(resetFormatDefaults);

const DAY = '2024-03-05';
const local = { skipConvert: true } as const;

describe('formatDate presets follow the locale', () => {
  it('keeps the English house style for every English locale', () => {
    expect(formatDate(DAY, { ...local })).toBe('05 Mar, 2024');
    expect(formatDate(DAY, { ...local, locale: 'en-GB' })).toBe('05 Mar, 2024');
  });

  it('writes other locales in their own order and words', () => {
    expect(formatDate(DAY, { ...local, locale: 'de-DE' })).toMatch(/^05\. M(ä|a)rz 2024$/);
    expect(formatDate(DAY, { ...local, locale: 'ja-JP' })).toContain('2024');
    expect(formatDate(DAY, { ...local, locale: 'ar-EG' })).toContain('مارس');
  });

  it('writes Arabic-Indic digits where the locale uses them', () => {
    expect(formatDate(DAY, { ...local, locale: 'ar-EG' })).toContain('٢٠٢٤');
  });

  it('can keep 0-9 in an Arabic locale', () => {
    const text = formatDate(DAY, { ...local, locale: 'ar-EG', numberingSystem: 'latn' });

    expect(text).toContain('2024');
    expect(text).toContain('مارس');
  });

  it('writes month and datetime presets in the locale', () => {
    expect(formatDate(DAY, { ...local, locale: 'ar-EG', mode: 'month' })).toContain('مارس');
    expect(
      formatDate('2024-03-05T14:30:00', { ...local, locale: 'de-DE', mode: 'datetime' })
    ).toMatch(/14:30/);
  });

  it('writes the apiDate preset with 0-9 in every locale', () => {
    for (const locale of ['en-US', 'ar-EG', 'fa-IR', 'hi-IN']) {
      expect(formatDate(DAY, { ...local, locale, mode: 'apiDate' })).toBe('2024-03-05');
    }
  });

  it('uses the default locale when none is passed', () => {
    setFormatDefaults({ locale: 'ar-EG' });

    expect(formatDate(DAY, local)).toContain('مارس');
    expect(formatDate(DAY, { ...local, mode: 'apiDate' })).toBe('2024-03-05');
  });
});

describe('formatDate patterns follow the locale', () => {
  const at = '2024-03-05T14:05:09';

  it('writes English names like dayjs', () => {
    expect(formatDate(at, { ...local, pattern: 'dddd, D MMMM YYYY' })).toBe(
      'Tuesday, 5 March 2024'
    );
    expect(formatDate(at, { ...local, pattern: 'ddd MMM D, YY' })).toBe('Tue Mar 5, 24');
  });

  it('writes every time token', () => {
    expect(formatDate(at, { ...local, pattern: 'HH:mm:ss' })).toBe('14:05:09');
    expect(formatDate(at, { ...local, pattern: 'H:m:s' })).toBe('14:5:9');
    expect(formatDate(at, { ...local, pattern: 'hh:mm A' })).toBe('02:05 PM');
    expect(formatDate(at, { ...local, pattern: 'h:mm a' })).toBe('2:05 pm');
    expect(formatDate('2024-03-05T00:05:00', { ...local, pattern: 'h A' })).toBe('12 AM');
  });

  it('keeps bracketed text as written', () => {
    expect(formatDate(at, { ...local, pattern: '[Day] D [of] MMMM' })).toBe('Day 5 of March');
  });

  it('writes month and weekday names in the locale', () => {
    expect(formatDate(at, { ...local, locale: 'de-DE', pattern: 'dddd, D. MMMM' })).toBe(
      'Dienstag, 5. März'
    );
    expect(formatDate(at, { ...local, locale: 'ar-EG', pattern: 'dddd D MMMM' })).toContain(
      'الثلاثاء'
    );
  });

  it('uses the form of the month that goes with a day (Russian genitive)', () => {
    expect(formatDate(at, { ...local, locale: 'ru', pattern: 'D MMMM' })).toBe('5 марта');
  });

  it('writes digits and AM/PM in the locale, and 0-9 on request', () => {
    expect(formatDate(at, { ...local, locale: 'ar-EG', pattern: 'YYYY-MM-DD' })).toBe('٢٠٢٤-٠٣-٠٥');
    expect(formatDate(at, { ...local, locale: 'ar-EG', pattern: 'h A' })).toBe('٢ م');
    expect(
      formatDate(at, { ...local, locale: 'ar-EG', pattern: 'YYYY-MM-DD', numberingSystem: 'latn' })
    ).toBe('2024-03-05');
  });

  it('lets intl win and honors its calendar and time zone', () => {
    expect(
      formatDate('2024-03-05T10:00:00Z', {
        locale: 'ar-EG',
        intl: { dateStyle: 'long', timeZone: 'UTC' },
        numberingSystem: 'latn',
      })
    ).toBe('5 مارس 2024');
    expect(
      formatDate('2024-03-05T10:00:00Z', {
        locale: 'en-US-u-ca-islamic',
        intl: { dateStyle: 'long', timeZone: 'UTC' },
      })
    ).toMatch(/AH|Sha|Ram/);
  });
});

describe('numbers follow the locale', () => {
  it.each([
    ['en-US', '1,234,567.5'],
    ['de-DE', '1.234.567,5'],
    ['fr-FR', /^1\s234\s567,5$/],
    ['hi-IN', '12,34,567.5'],
    ['ar-EG', '١٬٢٣٤٬٥٦٧٫٥'],
  ])('formatNumber in %s', (locale, expected) => {
    const text = formatNumber(1234567.5, { locale });

    if (expected instanceof RegExp) expect(text.replace(/[\u202f\u00a0]/g, ' ')).toMatch(expected);
    else expect(text).toBe(expected);
  });

  it('writes currency, percentage and compact numbers in the locale', () => {
    expect(formatCurrency(1234.5, { locale: 'de-DE', currency: 'EUR' })).toBe('1.234,50\u00a0€');
    expect(formatCurrency(1234.5, { locale: 'ar-EG', currency: 'EGP' })).toContain('١٬٢٣٤٫٥٠');
    expect(formatPercentage(12.5, { locale: 'de-DE' })).toBe('12,5\u00a0%');
    expect(formatCompactNumber(1_500_000, { locale: 'de-DE' })).toBe('1,5\u00a0Mio.');
  });

  it('can keep 0-9 with a numbering system', () => {
    expect(formatNumber(1234.5, { locale: 'ar-EG', intl: { numberingSystem: 'latn' } })).toBe(
      '1,234.5'
    );
  });

  it('follows the default locale', () => {
    setFormatDefaults({ locale: 'de-DE' });

    expect(formatNumber(1234.5)).toBe('1.234,5');
    expect(formatPercentage(50)).toBe('50\u00a0%');
  });
});

describe('file size, small decimals and durations follow the locale', () => {
  it('writes the number and unit names in the locale', () => {
    expect(formatFileSize(1_500_000, { locale: 'de-DE' })).toBe('1,50 MB');
    expect(formatFileSize(1500, { locale: 'ar-EG' })).toBe('١٫٥٠ كيلوبايت');
    expect(formatFileSize(0, { locale: 'de-DE' })).toBe('0 Byte');
  });

  it('keeps the English units for English locales and the binary base', () => {
    expect(formatFileSize(1500, { locale: 'en-GB' })).toBe('1.50 KB');
    expect(formatFileSize(1024, { locale: 'de-DE', binary: true })).toBe('1,00 KiB');
  });

  it('can turn localizing off', () => {
    expect(formatFileSize(1_500_000, { locale: 'de-DE', localized: false })).toBe('1.50 MB');
  });

  it('writes subscript decimals with the locale mark and digits', () => {
    expect(formatSubscriptZeros(0.00000123, { locale: 'de-DE' })).toBe('0,0₅123');
    expect(formatSubscriptZeros(0.00000123, { locale: 'ar-EG' })).toBe('٠٫٠₅١٢٣');
    expect(formatSubscriptZeros(0.5, { locale: 'de-DE' })).toBe('0,5');
    expect(formatSubscriptZeros('abc', { locale: 'ar-EG' })).toBe('abc');
  });

  it('keeps the html tag intact while localizing the visible digits', () => {
    const html = formatSubscriptZeros(0.00000123, { locale: 'ar-EG', html: true });

    expect(html).toContain(
      'class="text-sm font-semibold align-baseline relative -bottom-1 mx-0.5"'
    );
    expect(html).toContain('>٥</sub>١٢٣');
  });

  it('writes the clock in the locale digits', () => {
    expect(formatDuration(3723, { style: 'clock', locale: 'ar-EG' })).toBe('١:٠٢:٠٣');
    expect(formatDuration(3723, { style: 'clock', locale: 'en-US' })).toBe('1:02:03');
  });
});

describe('resolveLocale', () => {
  it('returns the canonical tag', () => {
    expect(resolveLocale('EN-us')).toBe('en-US');
  });

  it('falls back to the default for a malformed or missing tag, so a render never throws', () => {
    expect(resolveLocale('not a locale!')).toBe('en-US');
    expect(resolveLocale()).toBe('en-US');
    expect(formatNumber(1234.5, { locale: 'xx_yy!' })).toBe('1,234.5');
    expect(formatDate(DAY, { ...local, locale: '???' })).toBe('05 Mar, 2024');
  });

  it('falls back to the changed default', () => {
    setFormatDefaults({ locale: 'de-DE' });

    expect(resolveLocale('???')).toBe('de-DE');
  });
});
