import { ApiError, apiClient } from '@/services/api-client';
import {
  extractArray,
  normalizeSubEventRow,
  pick,
  pickString,
  toIsoDateString,
  unwrapRecord,
} from '@/services/api/shared';
import type { UtsavApiService } from '@/services/api-types';
import { ENDPOINTS } from '@/services/endpoints';
import type { SubEventCatalogItem } from '@/types/models';

export async function fetchRawSubEventRows(): Promise<Record<string, unknown>[]> {
  const res = await apiClient.get<unknown>(ENDPOINTS.subEvents.list);
  return extractArray(res, [
    'subEvents',
    'sub_events',
    'rows',
    'items',
    'data',
    'result',
    'list',
  ]);
}

export const subEventsApi: Pick<
  UtsavApiService,
  'fetchSubEvents' | 'addSubEvent' | 'updateSubEvent' | 'deleteSubEvent'
> = {
  fetchSubEvents: async () => {
    try {
      const rows = await fetchRawSubEventRows();
      return rows.map((row, idx): SubEventCatalogItem => {
        const subEventId =
          pickString(row, 'SUB_EVENT_ID', 'sub_event_id', 'subEventId', 'id') ||
          String(idx + 1);
        const eventIdRaw = pick(row, 'EVENT_ID', 'event_id', 'eventId');
        const venueArea = pickString(row, 'VENUE_PLACE', 'venue_place', 'venueArea');
        const name =
          pickString(row, 'SUB_EVENT_NAME', 'sub_event_name', 'subEventName', 'name') ||
          venueArea ||
          `Sub-Event ${idx + 1}`;
        const eventDate = toIsoDateString(
          pickString(row, 'EVENT_DATE', 'event_date', 'date'),
        );
        const fromDate = toIsoDateString(
          pickString(row, 'FROM_DATE', 'from_date') || eventDate,
        );
        const toDate = toIsoDateString(
          pickString(row, 'TO_DATE', 'to_date') || eventDate,
        );

        return {
          subEventId,
          eventId: eventIdRaw !== undefined ? String(eventIdRaw) : undefined,
          name,
          venueArea,
          city: pickString(row, 'CITY', 'city'),
          eventDate,
          fromDate,
          toDate,
        };
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return [];
      throw err;
    }
  },

  addSubEvent: async ({ typeKey, subEvent }) => {
    const eventDate = toIsoDateString(subEvent.eventDate);
    const fromDate = toIsoDateString(subEvent.fromDate || eventDate);
    const toDate = toIsoDateString(subEvent.toDate || eventDate);
    const rawEventId = subEvent.eventId ?? Number(typeKey);
    const resolvedEventId =
      Number.isFinite(Number(rawEventId)) && Number(rawEventId) > 0
        ? Number(rawEventId)
        : typeKey;

    const raw = await apiClient.post<unknown>(ENDPOINTS.subEvents.list, {
      EVENT_ID: resolvedEventId,
      VENUE_PLACE: subEvent.venuePlace.trim(),
      CITY: subEvent.city.trim(),
      EVENT_DATE: eventDate,
      FROM_DATE: fromDate,
      TO_DATE: toDate,
    });

    const created = normalizeSubEventRow(unwrapRecord(raw), 0);
    if (!created.name || created.name.startsWith('Sub-Event ')) {
      created.name = subEvent.venuePlace.trim();
    }

    return {
      created,
      eventTemplates: {},
      households: [],
    };
  },

  updateSubEvent: async ({ typeKey, subEventId, updates }) => {
    const eventDate = updates.eventDate
      ? toIsoDateString(updates.eventDate)
      : undefined;
    const fromDate = updates.fromDate
      ? toIsoDateString(updates.fromDate)
      : eventDate;
    const toDate = updates.toDate ? toIsoDateString(updates.toDate) : eventDate;
    const rawEventId = updates.eventId ?? Number(typeKey);
    const resolvedEventId =
      Number.isFinite(Number(rawEventId)) && Number(rawEventId) > 0
        ? Number(rawEventId)
        : undefined;

    const raw = await apiClient.patch<unknown>(
      ENDPOINTS.subEvents.byId(subEventId),
      {
        ...(resolvedEventId !== undefined ? { EVENT_ID: resolvedEventId } : {}),
        ...(updates.venuePlace !== undefined
          ? { VENUE_PLACE: updates.venuePlace.trim() }
          : {}),
        ...(updates.city !== undefined ? { CITY: updates.city.trim() } : {}),
        ...(eventDate ? { EVENT_DATE: eventDate } : {}),
        ...(fromDate ? { FROM_DATE: fromDate } : {}),
        ...(toDate ? { TO_DATE: toDate } : {}),
      },
    );

    return {
      updated: normalizeSubEventRow(unwrapRecord(raw), 0),
      eventTemplates: {},
    };
  },

  deleteSubEvent: async ({ subEventId }) => {
    await apiClient.delete<unknown>(ENDPOINTS.subEvents.byId(subEventId));
    return {
      deletedId: subEventId,
      eventTemplates: {},
      households: [],
    };
  },
};

