import parsePhoneNumberFromString from 'libphonenumber-js';
import { getFormatDefaults, type FormatBaseOptions } from './shared';

export interface FormatPhoneOptions extends Omit<FormatBaseOptions, 'locale'> {
  /**
   * `international` (default): `+1 415 555 2671`. `national`: `(415) 555-2671`, for a country's
   * own users. `e164`: `+14155552671`, for links and APIs. `uri`: `tel:+14155552671`.
   */
  style?: 'international' | 'national' | 'e164' | 'uri';
}

const STYLES = {
  international: 'INTERNATIONAL',
  national: 'NATIONAL',
  e164: 'E.164',
  uri: 'RFC3966',
} as const;

/**
 * A phone number written for people: `+14155552671` becomes `+1 415 555 2671`. A number that
 * cannot be read is returned as it was, so nothing the user typed is lost.
 */
export function formatPhone(
  value: string | null | undefined,
  options: FormatPhoneOptions = {}
): string {
  if (!value) return options.fallback ?? getFormatDefaults().fallback;
  const phone = parsePhoneNumberFromString(value);
  if (!phone) return value;
  return phone.format(STYLES[options.style ?? 'international']);
}
