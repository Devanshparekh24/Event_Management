import { ApiError, apiClient } from "@/services/api-client";
import { eventTypesApi } from "@/services/api/event-types.api";
import {
  extractArray,
  normalizeSubEventRow,
  pick,
  pickString,
  toBooleanFlag,
  toIsoDateString,
  unwrapRecord,
} from "@/services/api/shared";
import { fetchRawSubEventRows } from "@/services/api/sub-events.api";
import type {
  CreateEventsInputWithUser,
  UtsavApiService,
} from "@/services/api-types";
import { ENDPOINTS } from "@/services/endpoints";
import { useAppStore } from "@/store/use-app-store";
import type {
  EventTemplate,
  EventTemplatesMap,
  EventTypeMasterItem,
  RoleKind,
  SubEvent,
} from "@/types/models";

function isEventMasterRow(item: unknown): item is Record<string, unknown> {
  return Boolean(
    item &&
    typeof item === "object" &&
    ("EVENT_ID" in item ||
      "EVENT_NAME" in item ||
      "event_id" in item ||
      "event_name" in item ||
      "eventId" in item ||
      "eventName" in item),
  );
}

export const eventsApi: Pick<
  UtsavApiService,
  "fetchEventTemplates" | "createEvents" | "updateEventTemplate" | "deleteEvent"
> = {
  fetchEventTemplates: async (userId) => {
    const resolvedUserId = userId ?? useAppStore.getState().userId;
    if (!resolvedUserId) return {};

    try {
      const res = await apiClient.get<unknown>(
        ENDPOINTS.events.byUser(resolvedUserId),
      );
      if (!res || typeof res !== "object") return {};

      const eventRows = Array.isArray(res)
        ? res.filter(isEventMasterRow)
        : extractArray(res, [
            "events",
            "user_events",
            "rows",
            "items",
            "data",
          ]).filter(isEventMasterRow);

      if (!Array.isArray(res) && eventRows.length === 0) {
        return {};
      }

      const [subEventRows, eventTypes] = await Promise.all([
        fetchRawSubEventRows().catch(() => []),
        eventTypesApi
          .fetchEventTypes()
          .catch(() => [] as EventTypeMasterItem[]),
      ]);

      const eventTypeById = new Map(eventTypes.map((t) => [t.eventTypeId, t]));
      const map: EventTemplatesMap = {};

      eventRows.forEach((row, idx) => {
        const isActive = toBooleanFlag(
          pick(row, "IS_ACTIVE", "is_active", "isActive"),
          true,
        );
        if (!isActive) return;

        const eventId =
          pickString(row, "EVENT_ID", "event_id", "eventId", "id") ||
          String(idx + 1);
        const ownerUserId =
          pickString(row, "USER_ID", "user_id", "userId") || undefined;
        const eventTypeId =
          Number(pick(row, "EVENT_TYPE_ID", "event_type_id", "eventTypeId")) ||
          0;
        const matchedEventType = eventTypeById.get(eventTypeId);

        const typeLabel =
          matchedEventType?.eventTypeName ||
          pickString(
            row,
            "EVENT_TYPE_NAME",
            "event_type_name",
            "eventType",
            "type",
          ) ||
          (eventTypeId ? `Type #${eventTypeId}` : "Event");
        const type =
          matchedEventType?.typeKey ||
          typeLabel.toUpperCase().replace(/\s+/g, "_");

        const matchingSubEvents = subEventRows
          .filter(
            (se) =>
              pickString(se, "EVENT_ID", "event_id", "eventId") === eventId,
          )
          .map((se, sIdx) => normalizeSubEventRow(se, sIdx));

        const resolvedRoleKind: RoleKind = "HOST";
        const resolvedRoleLabel = resolvedRoleKind;

        const firstSub = matchingSubEvents[0];
        const template: EventTemplate = {
          eventId,
          eventTypeId,
          ownerUserId,
          roleKind: resolvedRoleKind,
          roleLabel: resolvedRoleLabel,
          type,
          label: typeLabel,
          title:
            pickString(row, "EVENT_NAME", "event_name", "eventName", "title") ||
            `Event #${eventId}`,
          dates: pickString(row, "dates"),
          city:
            pickString(row, "city") ||
            firstSub?.city ||
            firstSub?.venueArea ||
            "",
          venue: pickString(row, "VENUE", "venue") || firstSub?.venueArea || "",
          subEvents: matchingSubEvents,
        };
        map[eventId] = template;
      });

      return map;
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return {};
      throw err;
    }
  },

  createEvents: async (eventsInput) => {
    const wrapped: CreateEventsInputWithUser =
      eventsInput &&
      typeof eventsInput === "object" &&
      !Array.isArray(eventsInput) &&
      "events" in eventsInput
        ? eventsInput
        : { events: eventsInput };

    const drafts = Array.isArray(wrapped.events)
      ? wrapped.events
      : [wrapped.events];
    const storeUserId = useAppStore.getState().userId;
    const numericUserId = Number(wrapped.userId || storeUserId) || 0;

    const backendEventTypes = await eventTypesApi
      .fetchEventTypes()
      .catch(() => [] as EventTypeMasterItem[]);

    const createdKeys: string[] = [];
    const fallbackCreatedMap: EventTemplatesMap = {};

    for (const draft of drafts) {
      const matchedType =
        (draft.eventTypeId
          ? backendEventTypes.find((t) => t.eventTypeId === draft.eventTypeId)
          : undefined) ||
        backendEventTypes.find((t) => t.typeKey === draft.typeKey);
      const eventTypeId = draft.eventTypeId ?? matchedType?.eventTypeId;
      if (!eventTypeId || eventTypeId <= 0) {
        throw new ApiError({
          message: "Please select an event category from /events/types.",
          status: 400,
          code: "EVENT_TYPE_REQUIRED",
        });
      }

      // 1. Create main event in EVE_EVENT_MASTER
      const createdRaw = await apiClient.post<unknown>(ENDPOINTS.events.list, {
        EVENT_NAME: draft.title.trim(),
        EVENT_TYPE_ID: eventTypeId,
        USER_ID: numericUserId,
      });

      const createdObj = unwrapRecord(createdRaw);
      const rawEventId =
        typeof createdRaw === "number" || typeof createdRaw === "string"
          ? createdRaw
          : pick(createdObj, "EVENT_ID", "event_id", "eventId", "id");
      const createdEventIdNum = Number(rawEventId);
      if (
        rawEventId === undefined ||
        rawEventId === null ||
        String(rawEventId).trim() === "" ||
        (Number.isFinite(createdEventIdNum) && createdEventIdNum <= 0)
      ) {
        throw new ApiError({
          message: "POST /events did not return a valid EVENT_ID.",
          status: 500,
          code: "MISSING_EVENT_ID",
          details: createdRaw,
        });
      }

      const resolvedEventIdForFk =
        Number.isFinite(createdEventIdNum) && createdEventIdNum > 0
          ? createdEventIdNum
          : String(rawEventId).trim();
      const createdKey = String(resolvedEventIdForFk);
      createdKeys.push(createdKey);

      // 2. Create sub-events via POST /events/sub-events referencing EVENT_ID
      const createdSubEvents: SubEvent[] = [];
      const subEventsToCreate = draft.subEvents || [];

      for (const [subIdx, se] of subEventsToCreate.entries()) {
        const eventDate = toIsoDateString(se.eventDate || draft.dates);
        const fromDate = toIsoDateString(se.fromDate || eventDate);
        const toDate = toIsoDateString(se.toDate || eventDate);
        const venuePlace = (se.venueArea || draft.venue || "Main Venue").trim();
        const cityName = (se.city || draft.city || "").trim();

        const subRaw = await apiClient.post<unknown>(ENDPOINTS.subEvents.list, {
          EVENT_ID: resolvedEventIdForFk,
          VENUE_PLACE: venuePlace,
          CITY: cityName,
          EVENT_DATE: eventDate,
          FROM_DATE: fromDate,
          TO_DATE: toDate,
        });
        const normalized = normalizeSubEventRow(unwrapRecord(subRaw), subIdx);
        const fallbackLabel = (se.name || venuePlace).trim();
        if (!normalized.name || normalized.name.startsWith("Sub-Event ")) {
          normalized.name = fallbackLabel;
        }
        createdSubEvents.push(normalized);
      }

      const firstCreatedSub = createdSubEvents[0];
      const firstDraftSub = subEventsToCreate[0];
      const resolvedTypeLabel =
        matchedType?.eventTypeName || String(draft.typeKey || "Event");
      const resolvedTypeKey =
        matchedType?.typeKey ||
        resolvedTypeLabel.toUpperCase().replace(/\s+/g, "_");

      fallbackCreatedMap[createdKey] = {
        eventId: createdKey,
        eventTypeId,
        ownerUserId: numericUserId ? String(numericUserId) : undefined,
        roleKind: "HOST",
        roleLabel: "HOST",
        type: resolvedTypeKey,
        label: resolvedTypeLabel,
        title: draft.title.trim(),
        dates:
          (draft.dates || "").trim() ||
          firstCreatedSub?.date ||
          firstDraftSub?.eventDate ||
          "Upcoming",
        city: (draft.city || "").trim() || firstDraftSub?.city || "",
        venue:
          (draft.venue || "").trim() ||
          firstCreatedSub?.venueArea ||
          firstDraftSub?.venueArea ||
          "",
        subEvents: createdSubEvents,
      };
    }

    const latestTemplates = await eventsApi
      .fetchEventTemplates(wrapped.userId ? String(wrapped.userId) : undefined)
      .catch(() => ({}) as EventTemplatesMap);

    return {
      createdKeys,
      eventTemplates: {
        ...fallbackCreatedMap,
        ...latestTemplates,
      },
    };
  },

  updateEventTemplate: async ({
    eventKey,
    typeKey,
    title,
    eventTypeId,
    userId,
  }) => {
    const targetId = eventKey || typeKey || "";
    const numericUserId = Number(userId) || 0;
    const numericEventTypeId = Number(eventTypeId) || 0;

    const res = await apiClient.patch<unknown>(
      ENDPOINTS.events.byId(targetId),
      {
        EVENT_NAME: title.trim(),
        EVENT_TYPE_ID: numericEventTypeId,
        USER_ID: numericUserId,
        UPDATED_AT: new Date().toISOString(),
      },
    );

    if (
      res &&
      typeof res === "object" &&
      !isEventMasterRow(res) &&
      !("EVENT_ID" in res)
    ) {
      return res as EventTemplatesMap;
    }

    return eventsApi.fetchEventTemplates(
      numericUserId > 0 ? String(numericUserId) : undefined,
    );
  },

  deleteEvent: async (eventKey) => {
    const res = await apiClient.delete<unknown>(
      ENDPOINTS.events.byId(eventKey),
    );
    if (
      res &&
      typeof res === "object" &&
      "eventTemplates" in res &&
      (res as Record<string, unknown>).eventTemplates &&
      typeof (res as Record<string, unknown>).eventTemplates === "object"
    ) {
      const legacy = res as {
        deletedKey?: string | null;
        fallbackKey?: string;
        eventTemplates: EventTemplatesMap;
      };
      return {
        deletedKey: legacy.deletedKey ?? eventKey,
        fallbackKey:
          legacy.fallbackKey ?? Object.keys(legacy.eventTemplates)[0] ?? "",
        eventTemplates: legacy.eventTemplates,
      };
    }

    const latest = await eventsApi
      .fetchEventTemplates(useAppStore.getState().userId)
      .catch(() => ({}) as EventTemplatesMap);
    const nextTemplates = { ...latest };
    delete nextTemplates[eventKey];

    return {
      deletedKey: eventKey,
      fallbackKey: Object.keys(nextTemplates)[0] ?? "",
      eventTemplates: nextTemplates,
    };
  },
};
