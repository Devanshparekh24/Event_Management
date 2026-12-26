import type { RoleKind, SubEvent } from '@/types/models';
import { toIsoDateString as formatToIsoDate } from '@/utils/date';

/** Pick the first defined field from an API row across casing variants. */
export function pick<T = unknown>(
  row: Record<string, unknown>,
  ...keys: string[]
): T | undefined {
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null) {
      return row[key] as T;
    }
  }
  return undefined;
}

export function pickString(
  row: Record<string, unknown>,
  ...keys: string[]
): string {
  const val = pick(row, ...keys);
  return val !== undefined ? String(val).trim() : '';
}

export function toIsoDateString(raw?: string | null): string {
  return formatToIsoDate(raw);
}

export function toBooleanFlag(val: unknown, fallback = false): boolean {
  if (typeof val === 'boolean') return val;
  if (val === 1 || val === '1' || val === 'true') return true;
  if (val === 0 || val === '0' || val === 'false') return false;
  return fallback;
}

/** Extract an array from either a direct array or common response wrapper keys. */
export function extractArray(
  res: unknown,
  keys: string[] = ['rows', 'items', 'data', 'result', 'list'],
): Record<string, unknown>[] {
  const rawList = Array.isArray(res)
    ? res
    : res && typeof res === 'object'
      ? keys.reduce<unknown>(
          (found, k) => found ?? (res as Record<string, unknown>)[k],
          undefined,
        )
      : undefined;

  if (!Array.isArray(rawList)) return [];
  return rawList.filter(
    (item): item is Record<string, unknown> =>
      Boolean(item && typeof item === 'object'),
  );
}

/** Unwrap a single record from common API object/array wrappers. */
export function unwrapRecord(raw: unknown): Record<string, unknown> {
  if (Array.isArray(raw)) {
    const first = raw[0];
    return first && typeof first === 'object'
      ? (first as Record<string, unknown>)
      : {};
  }
  if (!raw || typeof raw !== 'object') return {};

  const obj = raw as Record<string, unknown>;
  for (const key of [
    'event',
    'subEvent',
    'mapping',
    'data',
    'row',
    'result',
    'created',
    'record',
    'item',
  ]) {
    const nested = obj[key];
    if (Array.isArray(nested) && nested[0] && typeof nested[0] === 'object') {
      return nested[0] as Record<string, unknown>;
    }
    if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
      return nested as Record<string, unknown>;
    }
  }
  return obj;
}

export function normalizeSubEventRow(
  row: Record<string, unknown>,
  idx: number,
): SubEvent {
  const id =
    pickString(row, 'SUB_EVENT_ID', 'sub_event_id', 'subEventId', 'id') ||
    String(idx + 1);
  const rawEventId = pick(row, 'EVENT_ID', 'event_id', 'eventId');
  const venueArea = pickString(row, 'VENUE_PLACE', 'venue_place', 'venueArea');
  const name =
    pickString(row, 'SUB_EVENT_NAME', 'sub_event_name', 'subEventName', 'name') ||
    venueArea ||
    `Sub-Event ${idx + 1}`;
  const date = pickString(
    row,
    'EVENT_DATE',
    'event_date',
    'FROM_DATE',
    'from_date',
    'date',
  );
  const fromDate = pickString(row, 'FROM_DATE', 'from_date') || date;
  const toDate = pickString(row, 'TO_DATE', 'to_date') || date;
  const city = pickString(row, 'CITY', 'city');

  return {
    id,
    eventId: rawEventId !== undefined ? String(rawEventId) : undefined,
    name,
    date: date ? date.slice(0, 10) : '',
    fromDate: fromDate ? fromDate.slice(0, 10) : undefined,
    toDate: toDate ? toDate.slice(0, 10) : undefined,
    city: city || undefined,
    time: pickString(row, 'TIME', 'time'),
    venueArea,
    dress: pickString(row, 'DRESS', 'dress'),
    meals: Array.isArray(row.meals) ? row.meals.map(String) : [],
    expectedPax:
      row.EXPECTED_PAX !== undefined || row.expectedPax !== undefined
        ? Number(row.EXPECTED_PAX ?? row.expectedPax) || undefined
        : undefined,
    invitedHouseholdIds: Array.isArray(row.invitedHouseholdIds)
      ? row.invitedHouseholdIds.map(String)
      : [],
    serviceBudgets: Array.isArray(row.serviceBudgets)
      ? (row.serviceBudgets as SubEvent['serviceBudgets'])
      : [],
  };
}

export function mapRoleTypeToKind(roleType: string): RoleKind | undefined {
  const normalized = roleType.trim().toUpperCase();
  if (normalized.includes('HOST')) return 'HOST';
  if (normalized.includes('GUEST')) return 'GUEST';
  if (normalized.includes('VENDOR') || normalized.includes('COORD')) {
    return 'VENDOR';
  }
  return undefined;
}

export function resolveRoleKindFromUnknown(
  rawRole: unknown,
  _rawRoleId?: unknown,
): RoleKind {
  if (typeof rawRole === 'string') {
    return mapRoleTypeToKind(rawRole) ?? 'HOST';
  }
  if (rawRole && typeof rawRole === 'object') {
    const label = pickString(
      rawRole as Record<string, unknown>,
      'ROLE_TYPE',
      'role_type',
      'roleType',
      'name',
    );
    if (label) return mapRoleTypeToKind(label) ?? 'HOST';
  }
  return 'HOST';
}
