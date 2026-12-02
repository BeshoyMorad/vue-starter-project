import { localizeNumerals, resolveLocale } from './shared';

// Small decimals as text: crypto prices, balances, scientific notation.

// ==============================================================================
// Subscript Zeros
// ==============================================================================

const SUBSCRIPTS = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];

function toSubscript(num: number): string {
  return String(num)
    .split('')
    .map((digit) => SUBSCRIPTS[parseInt(digit, 10)] || digit)
    .join('');
}

export interface FormatSubscriptZerosOptions {
  maxDigits?: number;
  html?: boolean;
  /** Writes the digits and decimal mark of this locale. Defaults to the format default. */
  locale?: string;
  numberingSystem?: string;
}

/** 0.00000123 becomes 0.0₅123, in the locale's digits and decimal mark. */
export function formatSubscriptZeros(
  valueStr: string | number,
  options: FormatSubscriptZerosOptions = {}
): string {
  const text = subscriptZeros(valueStr, options);
  if (Number.isNaN(Number(valueStr))) return text;

  const locale = resolveLocale(options.locale);
  // Tags (the html variant) keep their attributes; only the visible digits are rewritten.
  return text.replace(/<[^>]*>|[0-9.]/g, (match) =>
    match.length > 1 ? match : localizeNumerals(match, locale, options.numberingSystem)
  );
}

function subscriptZeros(valueStr: string | number, options: FormatSubscriptZerosOptions): string {
  const num = Number(valueStr);
  if (isNaN(num) || num === 0) return String(valueStr);

  const { maxDigits = 4, html = false } = options;

  // First convert to a high precision fixed string to calculate zero count
  const str = num.toFixed(18).replace(/0+$/, '');
  const match = str.match(/^0\.(0{4,})([1-9]\d*)$/);

  if (match && match[1]) {
    const zeroCount = match[1].length;

    // Round to (zeroCount + maxDigits) decimal places
    const roundedStr = num.toFixed(zeroCount + maxDigits).replace(/0+$/, '');
    const roundedMatch = roundedStr.match(/^0\.(0{4,})([1-9]\d*)$/);

    if (roundedMatch && roundedMatch[1] && roundedMatch[2]) {
      const newZeroCount = roundedMatch[1].length;
      const remainingDigits = roundedMatch[2];
      if (html) {
        return `0.0<sub class="text-sm font-semibold align-baseline relative -bottom-1 mx-0.5">${newZeroCount}</sub>${remainingDigits}`;
      }
      return `0.0${toSubscript(newZeroCount)}${remainingDigits}`;
    }
    return roundedStr;
  }

  // Fallback for normal decimals (e.g. 0.00123)
  if (str.includes('.')) {
    const parts = str.split('.');
    if (parts[1] && parts[1].length > maxDigits) {
      return num.toFixed(maxDigits).replace(/0+$/, '');
    }
  }

  return str;
}

// ==============================================================================
// Plain Decimal String
// ==============================================================================

/**
 * Converts a numeric value or string to a plain decimal representation,
 * expanding scientific notation (e.g. "1e-7" -> "0.0000001", "1.5e-5" -> "0.000015").
 */
export function toPlainDecimalString(val: string | number | null | undefined): string {
  if (val == null) return '';
  const str = typeof val === 'string' ? val.trim() : String(val);
  if (!str || isNaN(Number(str))) return str;
  if (!/[eE]/.test(str)) return str;

  const [mantissa, exponentStr] = str.split(/[eE]/);
  if (!mantissa || exponentStr === undefined) return str;
  const exponent = Number(exponentStr);
  const isNegative = mantissa.startsWith('-');
  const absMantissa = isNegative ? mantissa.slice(1) : mantissa;

  const [integerPart = '', decimalPart = ''] = absMantissa.split('.');
  const digits = integerPart + decimalPart;

  let result: string;
  if (exponent < 0) {
    const leadingZeros = Math.abs(exponent) - integerPart.length;
    if (leadingZeros >= 0) {
      result = `0.${'0'.repeat(leadingZeros)}${digits}`;
    } else {
      const splitPos = integerPart.length + exponent;
      result = `${digits.slice(0, splitPos)}.${digits.slice(splitPos)}`;
    }
  } else {
    const trailingZeros = exponent - decimalPart.length;
    if (trailingZeros >= 0) {
      result = `${digits}${'0'.repeat(trailingZeros)}`;
    } else {
      const splitPos = integerPart.length + exponent;
      result = `${digits.slice(0, splitPos)}.${digits.slice(splitPos)}`;
    }
  }

  return (isNegative ? '-' : '') + result;
}
