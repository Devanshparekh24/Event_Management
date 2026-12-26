import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(customParseFormat);

export const ISO_DATE_FORMAT = 'YYYY-MM-DD';

export function getTodayIsoDate(): string {
  return dayjs().format(ISO_DATE_FORMAT);
}

export function isValidIsoDate(raw?: string | null): boolean {
  const trimmed = (raw || '').trim();
  if (!trimmed) return false;
  return dayjs(trimmed, ISO_DATE_FORMAT, true).isValid();
}

export function parseIsoOrToday(raw?: string | null): Date {
  const trimmed = (raw || '').trim();
  const parsed = dayjs(trimmed, ISO_DATE_FORMAT, true);
  if (parsed.isValid()) return parsed.toDate();
  const fallback = dayjs(trimmed);
  return fallback.isValid() ? fallback.toDate() : dayjs().toDate();
}

export function formatIsoDate(input: Date | string | dayjs.Dayjs): string {
  const parsed = dayjs(input);
  return parsed.isValid()
    ? parsed.format(ISO_DATE_FORMAT)
    : getTodayIsoDate();
}

export function toIsoDateString(raw?: string | null): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return getTodayIsoDate();
  const strict = dayjs(trimmed, ISO_DATE_FORMAT, true);
  if (strict.isValid()) return strict.format(ISO_DATE_FORMAT);
  const parsed = dayjs(trimmed);
  return parsed.isValid() ? parsed.format(ISO_DATE_FORMAT) : getTodayIsoDate();
}

export function isToDateOnOrAfterFromDate(
  fromDate: string,
  toDate: string,
): boolean {
  const from = dayjs(fromDate.trim(), ISO_DATE_FORMAT, true);
  const to = dayjs(toDate.trim(), ISO_DATE_FORMAT, true);
  if (!from.isValid() || !to.isValid()) return true;
  return !to.isBefore(from, 'day');
}

export function formatDisplayDate(
  raw?: string | null,
  format = 'DD MMM YYYY',
): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  const parsed = dayjs(trimmed);
  return parsed.isValid() ? parsed.format(format) : trimmed;
}

export { dayjs };
