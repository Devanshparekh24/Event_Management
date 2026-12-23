/**
 * Strips non-digit characters and returns normalized numeric digits.
 */
export function normalizeMobileDigits(mobile: string): string {
  const digits = mobile.replace(/\D/g, '');
  return digits || mobile.trim();
}

/**
 * Normalizes a phone number to a consistent lookup key (last 10 digits when longer)
 * so '+91 98765 43210' and '9876543210' match reliably.
 */
export function getPhoneMatchKey(mobile: string): string {
  const digits = mobile.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

/**
 * Formats a mobile number with an optional country code prefix for display.
 */
export function formatPhoneDisplay(mobile: string, countryCode = '+91'): string {
  const trimmed = mobile.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('+')) return trimmed;
  return countryCode ? `${countryCode} ${trimmed}` : trimmed;
}
