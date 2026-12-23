import {
  ApiError,
  apiClient,
  clearAuthToken,
  setAuthToken,
} from '@/services/api-client';
import type {
  AddVendorResponse,
  AuthSessionResponse,
  CreateEventsInputWithUser,
  CreateUserEventRoleMappingPayload,
  CreateUserRightsPayload,
  DeleteHouseholdResponse,
  SendOtpResponse,
  UtsavApiService,
} from '@/services/api-types';
import { ENDPOINTS } from '@/services/endpoints';
import type {
  EventTemplate,
  EventTemplatesMap,
  EventTypeKey,
  EventTypeMasterItem,
  Household,
  InvitedEvent,
  PickupTrip,
  RoleKind,
  RoleMasterItem,
  RoomItem,
  SubEvent,
  SubEventCatalogItem,
  UserEventRoleMappingItem,
  UserRightsItem,
  UserSession,
  VehicleItem,
  VendorItem,
} from '@/types/models';

const EVENT_TYPE_ID_TO_KEY: Record<number, EventTypeKey> = {
  1: 'WEDDING',
  2: 'ANNIVERSARY',
  3: 'BIRTHDAY',
  4: 'HOUSEWARMING',
};

const EVENT_TYPE_KEY_TO_ID: Record<EventTypeKey, number> = {
  WEDDING: 1,
  ANNIVERSARY: 2,
  BIRTHDAY: 3,
  HOUSEWARMING: 4,
};

const EVENT_TYPE_LABEL: Record<EventTypeKey, string> = {
  WEDDING: 'Wedding',
  ANNIVERSARY: 'Anniversary',
  BIRTHDAY: 'Birthday',
  HOUSEWARMING: 'Housewarming',
};

function toIsoDateString(raw?: string | null): string {
  const trimmed = (raw || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) {
    return trimmed.slice(0, 10);
  }
  const parsed = trimmed ? new Date(trimmed) : null;
  if (parsed && !Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

function extractArray(
  res: unknown,
  keys: string[] = ['rows', 'items', 'data', 'events', 'subEvents', 'mappings'],
): Record<string, unknown>[] {
  const rawList = Array.isArray(res)
    ? res
    : res && typeof res === 'object'
      ? keys.reduce<unknown>(
          (found, k) =>
            found ?? (res as Record<string, unknown>)[k],
          undefined,
        )
      : undefined;
  if (!Array.isArray(rawList)) return [];
  return rawList.filter(
    (item): item is Record<string, unknown> =>
      Boolean(item && typeof item === 'object'),
  );
}

function unwrapRecord(raw: unknown): Record<string, unknown> {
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

function normalizeSubEventRow(
  row: Record<string, unknown>,
  idx: number,
): SubEvent {
  const id = String(
    row.SUB_EVENT_ID ?? row.sub_event_id ?? row.subEventId ?? row.id ?? idx + 1,
  );
  const name = String(
    row.SUB_EVENT_NAME ??
      row.sub_event_name ??
      row.subEventName ??
      row.name ??
      row.VENUE_PLACE ??
      `Sub-Event ${idx + 1}`,
  );
  const date = String(
    row.EVENT_DATE ??
      row.event_date ??
      row.FROM_DATE ??
      row.from_date ??
      row.date ??
      '',
  );
  const venueArea = String(
    row.VENUE_PLACE ?? row.venue_place ?? row.venueArea ?? '',
  );
  const city = String(row.CITY ?? row.city ?? '');
  const fromDate = String(row.FROM_DATE ?? row.from_date ?? date);
  const toDate = String(row.TO_DATE ?? row.to_date ?? date);
  const rawEventId = row.EVENT_ID ?? row.event_id ?? row.eventId;
  return {
    id,
    eventId:
      rawEventId !== undefined && rawEventId !== null
        ? String(rawEventId)
        : undefined,
    name,
    date: date ? date.slice(0, 10) : '',
    fromDate: fromDate ? fromDate.slice(0, 10) : undefined,
    toDate: toDate ? toDate.slice(0, 10) : undefined,
    city: city || undefined,
    time: String(row.TIME ?? row.time ?? 'TBD'),
    venueArea,
    dress: String(row.DRESS ?? row.dress ?? 'Festive'),
    meals: Array.isArray(row.meals)
      ? row.meals.map((m) => String(m))
      : ['Dinner'],
    expectedPax:
      row.EXPECTED_PAX !== undefined || row.expectedPax !== undefined
        ? Number(row.EXPECTED_PAX ?? row.expectedPax) || undefined
        : undefined,
    invitedHouseholdIds: Array.isArray(row.invitedHouseholdIds)
      ? row.invitedHouseholdIds.map((h) => String(h))
      : [],
    serviceBudgets: Array.isArray(row.serviceBudgets)
      ? (row.serviceBudgets as SubEvent['serviceBudgets'])
      : [],
  };
}

function mapEventTypeFromUnknown(
  rawTypeId?: unknown,
  rawTypeName?: unknown,
): EventTypeKey {
  const numId = Number(rawTypeId);
  if (numId && EVENT_TYPE_ID_TO_KEY[numId]) {
    return EVENT_TYPE_ID_TO_KEY[numId];
  }
  const upper = String(rawTypeName ?? '').trim().toUpperCase();
  if (upper.includes('ANNIVERSARY')) return 'ANNIVERSARY';
  if (upper.includes('BIRTHDAY')) return 'BIRTHDAY';
  if (upper.includes('HOUSE')) return 'HOUSEWARMING';
  return 'WEDDING';
}

function mapRoleTypeToKind(roleType: string): RoleKind | undefined {
  const normalized = roleType.trim().toUpperCase();
  if (normalized.includes('HOST')) return 'HOST';
  if (normalized.includes('GUEST')) return 'GUEST';
  if (normalized.includes('VENDOR') || normalized.includes('COORD')) {
    return 'VENDOR';
  }
  return undefined;
}

function resolveRoleKindFromUnknown(
  rawRole: unknown,
  rawRoleId?: unknown,
): RoleKind {
  if (typeof rawRole === 'string') {
    const mapped = mapRoleTypeToKind(rawRole);
    if (mapped) return mapped;
  }
  if (rawRole && typeof rawRole === 'object') {
    const obj = rawRole as Record<string, unknown>;
    const label = obj.ROLE_TYPE ?? obj.role_type ?? obj.roleType ?? obj.name;
    if (typeof label === 'string') {
      const mapped = mapRoleTypeToKind(label);
      if (mapped) return mapped;
    }
  }
  const idNum = Number(rawRoleId);
  if (idNum === 2) return 'GUEST';
  if (idNum === 3) return 'VENDOR';
  return 'HOST';
}

function normalizeAuthSession(
  raw: unknown,
  fallbackMobile: string,
): AuthSessionResponse {
  const root =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const userObj =
    root.user && typeof root.user === 'object'
      ? (root.user as Record<string, unknown>)
      : root;
  const tokensObj =
    root.tokens && typeof root.tokens === 'object'
      ? (root.tokens as Record<string, unknown>)
      : null;

  const token = String(
    root.token ??
      root.accessToken ??
      root.access_token ??
      root.jwt ??
      tokensObj?.accessToken ??
      tokensObj?.access_token ??
      tokensObj?.token ??
      '',
  );
  const role = resolveRoleKindFromUnknown(
    root.role ?? userObj.role ?? userObj.ROLE_TYPE ?? userObj.roleType ?? root.roleType ?? root.ROLE_TYPE,
    userObj.ROLE_ID ?? userObj.roleId ?? userObj.role_id ?? root.roleId,
  );

  const rawUserId =
    userObj.USER_ID ??
    userObj.user_id ??
    userObj.userId ??
    userObj.id ??
    root.USER_ID ??
    root.user_id ??
    root.userId;
  const resolvedUserId =
    rawUserId !== undefined && rawUserId !== null && String(rawUserId).trim() !== ''
      ? String(rawUserId).trim()
      : undefined;
  const resolvedMobile = String(
    userObj.MOBILE ?? userObj.mobile ?? userObj.phone ?? fallbackMobile,
  );

  const user: UserSession = {
    userId: resolvedUserId,
    name: String(
      userObj.NAME ?? userObj.name ?? userObj.fullName ?? '',
    ),
    mobile: resolvedMobile,
    phone: resolvedMobile,
    email:
      typeof (userObj.MAIL ?? userObj.mail ?? userObj.email) === 'string'
        ? String(userObj.MAIL ?? userObj.mail ?? userObj.email)
        : undefined,
    city: String(userObj.CITY ?? userObj.city ?? ''),
    role,
    verified: Boolean(
      userObj.verified ?? userObj.IS_ACTIVE ?? userObj.isActive ?? true,
    ),
  };

  return { token, user };
}

function normalizeRoleRecord(raw: unknown, index: number): RoleMasterItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const row = raw as Record<string, unknown>;
  const rawId = row.ROLE_ID ?? row.role_id ?? row.roleId ?? row.id ?? index + 1;
  const rawType =
    row.ROLE_TYPE ?? row.role_type ?? row.roleType ?? row.name ?? '';
  const roleType = String(rawType).trim();
  if (!roleType) return null;

  const rawActive = row.IS_ACTIVE ?? row.is_active ?? row.isActive ?? true;
  const isActive =
    typeof rawActive === 'boolean'
      ? rawActive
      : rawActive === 1 || rawActive === '1' || rawActive === 'true';

  return {
    roleId: Number(rawId) || index + 1,
    roleType,
    isActive,
    roleKind: mapRoleTypeToKind(roleType),
  };
}

function decodeJwtPayloadDev(token: string): Record<string, unknown> | null {
  try {
    const part = token.split('.')[1];
    if (!part || typeof globalThis.atob !== 'function') return null;
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    return JSON.parse(globalThis.atob(padded)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export const httpUtsavApi: UtsavApiService = {
  fetchRoles: async () => {
    const res = await apiClient.get<unknown>(ENDPOINTS.roles.list);
    const list = Array.isArray(res)
      ? res
      : res && typeof res === 'object'
        ? ((res as Record<string, unknown>).roles ??
          (res as Record<string, unknown>).rows ??
          (res as Record<string, unknown>).items ??
          [])
        : [];

    if (!Array.isArray(list)) return [];
    return list
      .map((item, idx) => normalizeRoleRecord(item, idx))
      .filter((item): item is RoleMasterItem => item !== null && item.isActive);
  },

  fetchEventTypes: async () => {
    try {
      const res = await apiClient.get<unknown>(ENDPOINTS.eventTypes.list);
      const rows = extractArray(res, [
        'eventTypes',
        'event_types',
        'rows',
        'items',
        'data',
        'result',
        'list',
      ]);
      return rows
        .map((row, idx): EventTypeMasterItem | null => {
          const rawId =
            row.EVENT_TYPE_ID ?? row.event_type_id ?? row.eventTypeId ?? row.id ?? idx + 1;
          const eventTypeId = Number(rawId);
          const eventTypeName = String(
            row.EVENT_TYPE_NAME ??
              row.event_type_name ??
              row.eventTypeName ??
              row.name ??
              '',
          ).trim();
          if (!eventTypeName) return null;
          const rawActive =
            row.IS_ACTIVE ?? row.is_active ?? row.isActive ?? true;
          const isActive =
            typeof rawActive === 'boolean'
              ? rawActive
              : rawActive === 1 || rawActive === '1' || rawActive === 'true';
          return {
            eventTypeId: Number.isFinite(eventTypeId) && eventTypeId > 0 ? eventTypeId : idx + 1,
            eventTypeName,
            typeKey: mapEventTypeFromUnknown(eventTypeId, eventTypeName),
            isActive,
          };
        })
        .filter((item): item is EventTypeMasterItem => item !== null && item.isActive);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return [];
      throw err;
    }
  },

  fetchSubEvents: async () => {
    try {
      const res = await apiClient.get<unknown>(ENDPOINTS.subEvents.list);
      const rows = extractArray(res, [
        'subEvents',
        'sub_events',
        'rows',
        'items',
        'data',
        'result',
        'list',
      ]);
      return rows.map((row, idx): SubEventCatalogItem => {
        const subEventId = String(
          row.SUB_EVENT_ID ?? row.sub_event_id ?? row.subEventId ?? row.id ?? idx + 1,
        );
        const eventIdRaw = row.EVENT_ID ?? row.event_id ?? row.eventId;
        const name = String(
          row.SUB_EVENT_NAME ??
            row.sub_event_name ??
            row.subEventName ??
            row.name ??
            row.VENUE_PLACE ??
            row.venue_place ??
            `Sub-Event ${idx + 1}`,
        ).trim();
        const venueArea = String(
          row.VENUE_PLACE ?? row.venue_place ?? row.venueArea ?? '',
        ).trim();
        const city = String(row.CITY ?? row.city ?? '').trim();
        const eventDate = toIsoDateString(
          String(row.EVENT_DATE ?? row.event_date ?? row.date ?? ''),
        );
        const fromDate = toIsoDateString(
          String(row.FROM_DATE ?? row.from_date ?? eventDate),
        );
        const toDate = toIsoDateString(
          String(row.TO_DATE ?? row.to_date ?? eventDate),
        );
        return {
          subEventId,
          eventId:
            eventIdRaw !== undefined && eventIdRaw !== null
              ? String(eventIdRaw)
              : undefined,
          name,
          venueArea,
          city,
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

  fetchUserEventRoleMappings: async (userId) => {
    try {
      const res = await apiClient.get<unknown>(
        ENDPOINTS.userEventRoleMappings.list,
      );
      const rows = extractArray(res, ['mappings', 'rows', 'items', 'data']);
      return rows
        .map((row): UserEventRoleMappingItem | null => {
          const rawEventId = row.EVENT_ID ?? row.event_id ?? row.eventId;
          const rawUserId = row.USER_ID ?? row.user_id ?? row.userId;
          const rawRoleId = row.ROLE_ID ?? row.role_id ?? row.roleId;
          if (rawEventId === undefined || rawRoleId === undefined) return null;
          const rawActive =
            row.IS_ACTIVE ?? row.is_active ?? row.isActive ?? true;
          const isActive =
            typeof rawActive === 'boolean'
              ? rawActive
              : rawActive === 1 || rawActive === '1' || rawActive === 'true';
          const roleType = String(
            row.ROLE_TYPE ?? row.role_type ?? row.roleType ?? '',
          );
          return {
            userRoleId:
              (row.USER_ROLE_ID ?? row.user_role_id ?? row.id) as
                | string
                | number
                | undefined,
            userId: (rawUserId ?? '') as string | number,
            eventId: rawEventId as string | number,
            roleId: rawRoleId as string | number,
            roleType: roleType || undefined,
            roleKind: resolveRoleKindFromUnknown(roleType, rawRoleId),
            isActive,
          };
        })
        .filter((item): item is UserEventRoleMappingItem => {
          if (!item || !item.isActive) return false;
          if (userId && item.userId !== '' && String(item.userId) !== String(userId)) {
            return false;
          }
          return true;
        });
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return [];
      return [];
    }
  },

  createUserEventRoleMapping: async (payload: CreateUserEventRoleMappingPayload) => {
    const res = await apiClient.post<unknown>(
      ENDPOINTS.userEventRoleMappings.list,
      {
        USER_ID: payload.userId,
        ROLE_ID: payload.roleId,
        EVENT_ID: payload.eventId,
      },
    );
    const row = unwrapRecord(res);
    const roleId = row.ROLE_ID ?? row.roleId ?? payload.roleId;
    return {
      userRoleId: (row.USER_ROLE_ID ?? row.id) as string | number | undefined,
      userId: (row.USER_ID ?? payload.userId) as string | number,
      eventId: (row.EVENT_ID ?? payload.eventId) as string | number,
      roleId: roleId as string | number,
      roleKind: resolveRoleKindFromUnknown(row.ROLE_TYPE, roleId),
      isActive: Boolean(row.IS_ACTIVE ?? true),
    };
  },

  fetchUserRights: async (userId) => {
    try {
      const res = await apiClient.get<unknown>(ENDPOINTS.userRights.list);
      const rows = extractArray(res, [
        'userRights',
        'user_rights',
        'rights',
        'rows',
        'items',
        'data',
      ]);
      const toBool = (val: unknown, fallback = false) =>
        typeof val === 'boolean'
          ? val
          : val === 1 || val === '1' || val === 'true'
            ? true
            : val === 0 || val === '0' || val === 'false'
              ? false
              : fallback;

      return rows
        .map((row): UserRightsItem | null => {
          const rawEventId =
            row.event_id ?? row.EVENT_ID ?? row.EVENTID ?? row.eventId;
          const rawUserId =
            row.user_id ?? row.USER_ID ?? row.USERID ?? row.userId;
          if (rawEventId === undefined || rawUserId === undefined) return null;
          return {
            rightsId: (row.rights_id ?? row.RIGHTS_ID ?? row.id) as
              | string
              | number
              | undefined,
            userId: rawUserId as string | number,
            eventId: rawEventId as string | number,
            isView: toBool(row.is_view ?? row.IS_VIEW, true),
            isAdd: toBool(row.is_add ?? row.IS_ADD, false),
            isEdit: toBool(row.is_edit ?? row.IS_EDIT, false),
            isDelete: toBool(row.is_delete ?? row.IS_DELETE, false),
            isSpecial: toBool(row.is_special ?? row.IS_SPECIAL, false),
          };
        })
        .filter((item): item is UserRightsItem => {
          if (!item) return false;
          if (userId && String(item.userId) !== String(userId)) {
            return false;
          }
          return true;
        });
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return [];
      return [];
    }
  },

  createUserRights: async (payload: CreateUserRightsPayload) => {
    const res = await apiClient.post<unknown>(ENDPOINTS.userRights.list, {
      user_id: payload.user_id,
      event_id: payload.event_id,
      is_view: payload.is_view,
      is_add: payload.is_add,
      is_edit: payload.is_edit,
      is_delete: payload.is_delete,
      is_special: payload.is_special,
    });
    const row = unwrapRecord(res);
    return {
      rightsId: (row.rights_id ?? row.RIGHTS_ID ?? row.id) as
        | string
        | number
        | undefined,
      userId: (row.user_id ?? row.USERID ?? payload.user_id) as string | number,
      eventId: (row.event_id ?? row.EVENTID ?? payload.event_id) as
        | string
        | number,
      isView: Boolean(row.is_view ?? row.IS_VIEW ?? payload.is_view),
      isAdd: Boolean(row.is_add ?? row.IS_ADD ?? payload.is_add),
      isEdit: Boolean(row.is_edit ?? row.IS_EDIT ?? payload.is_edit),
      isDelete: Boolean(row.is_delete ?? row.IS_DELETE ?? payload.is_delete),
      isSpecial: Boolean(row.is_special ?? row.IS_SPECIAL ?? payload.is_special),
    };
  },

  sendOtp: (payload) =>
    apiClient.post<SendOtpResponse>(ENDPOINTS.auth.sendOtp, payload),

  verifyOtp: async (payload) => {
    const res = await apiClient.post<AuthSessionResponse>(
      ENDPOINTS.auth.verifyOtp,
      payload,
    );
    if (payload.purpose === 'LOGIN' && res.token) setAuthToken(res.token);
    return res;
  },

  loginWithPassword: async (payload) => {
    clearAuthToken();
    const cleanMobile = payload.mobile.replace(/\D/g, '') || payload.mobile.trim();
    const res = await apiClient.post<unknown>(ENDPOINTS.auth.login, {
      mobile: cleanMobile,
      password: payload.password,
    });
    const session = normalizeAuthSession(res, cleanMobile);
    if (session.token) {
      setAuthToken(session.token);
      if (__DEV__) {
        const claims = decodeJwtPayloadDev(session.token);
        if (claims) {
          console.log('[Login] JWT claims:', {
            sub: claims.sub,
            role: claims.role ?? claims.role_id ?? claims.roleId,
            exp: claims.exp,
          });
        }
      }
    } else if (__DEV__) {
      console.warn('[Login] Response did not include a recognized token field:', res);
    }
    return session;
  },

  registerUser: async (payload) => {
    const cleanMobile =
      payload.mobile.replace(/\D/g, '') || payload.mobile.trim();

    const trimmedEmail = payload.email?.trim();
    const userRes = await apiClient.post<unknown>(ENDPOINTS.auth.register, {
      name: payload.fullName.trim(),
      mobile: cleanMobile,
      password: payload.password,
      ...(trimmedEmail ? { email: trimmedEmail } : {}),
      dob: payload.dob.trim(),
      city: payload.city.trim(),
    });

    const root =
      userRes && typeof userRes === 'object'
        ? (userRes as Record<string, unknown>)
        : {};
    const nestedUser =
      root.user && typeof root.user === 'object'
        ? (root.user as Record<string, unknown>)
        : root;

    const rawUserId =
      nestedUser.USER_ID ??
      nestedUser.user_id ??
      nestedUser.userId ??
      nestedUser.id ??
      root.USER_ID ??
      root.user_id ??
      root.userId ??
      root.id;
    const createdUserId = Number(rawUserId);

    const user: UserSession = {
      userId:
        Number.isFinite(createdUserId) && createdUserId > 0
          ? createdUserId
          : undefined,
      name: String(
        nestedUser.NAME ?? nestedUser.name ?? payload.fullName.trim(),
      ),
      phone: String(nestedUser.MOBILE ?? nestedUser.mobile ?? cleanMobile),
      email:
        typeof (nestedUser.MAIL ?? nestedUser.mail ?? nestedUser.email) === 'string'
          ? String(nestedUser.MAIL ?? nestedUser.mail ?? nestedUser.email)
          : payload.email?.trim() || undefined,
      city: String(nestedUser.CITY ?? nestedUser.city ?? payload.city.trim()),
      role: 'HOST',
      verified: false,
    };

    const otpPreview =
      typeof root.otpPreview === 'string' ? root.otpPreview : undefined;

    return {
      otpPreview,
      expiresInSec: Number(root.expiresInSec) || 30,
      user,
    };
  },

  fetchEventTemplates: async (userId) => {
    try {
      const res = await apiClient.get<unknown>(ENDPOINTS.events.list);
      if (!res || typeof res !== 'object') return {};

      const isEventMasterRow = (item: unknown): item is Record<string, unknown> =>
        Boolean(
          item &&
            typeof item === 'object' &&
            ('EVENT_ID' in item ||
              'event_id' in item ||
              'EVENT_NAME' in item ||
              'eventName' in item),
        );

      const eventRows = Array.isArray(res)
        ? res.filter(isEventMasterRow)
        : extractArray(res, ['events', 'rows', 'items', 'data']).filter(
            isEventMasterRow,
          );

      // Legacy EventTemplatesMap shape support
      if (!Array.isArray(res) && eventRows.length === 0) {
        return res as EventTemplatesMap;
      }

      const [subEventsRes, mappings, roles, eventTypes] = await Promise.all([
        apiClient
          .get<unknown>(ENDPOINTS.subEvents.list)
          .catch(() => []),
        httpUtsavApi.fetchUserEventRoleMappings(userId).catch(() => []),
        httpUtsavApi.fetchRoles().catch(() => [] as RoleMasterItem[]),
        httpUtsavApi.fetchEventTypes().catch(() => [] as EventTypeMasterItem[]),
      ]);

      const subEventRows = extractArray(subEventsRes, [
        'subEvents',
        'sub_events',
        'rows',
        'items',
        'data',
      ]);

      const roleById = new Map<string, RoleMasterItem>();
      roles.forEach((r) => roleById.set(String(r.roleId), r));
      const eventTypeById = new Map<number, EventTypeMasterItem>();
      eventTypes.forEach((t) => eventTypeById.set(t.eventTypeId, t));

      const map: EventTemplatesMap = {};
      eventRows.forEach((row, idx) => {
        const rawActive =
          row.IS_ACTIVE ?? row.is_active ?? row.isActive ?? true;
        const isActive =
          typeof rawActive === 'boolean'
            ? rawActive
            : rawActive === 1 || rawActive === '1' || rawActive === 'true';
        if (!isActive) return;

        const eventId = String(
          row.EVENT_ID ?? row.event_id ?? row.eventId ?? row.id ?? idx + 1,
        );
        const ownerUserId =
          row.USER_ID ?? row.user_id ?? row.userId
            ? String(row.USER_ID ?? row.user_id ?? row.userId)
            : undefined;
        const eventTypeId =
          Number(row.EVENT_TYPE_ID ?? row.event_type_id ?? row.eventTypeId) || 1;
        const matchedEventType = eventTypeById.get(eventTypeId);
        const type =
          matchedEventType?.typeKey ??
          mapEventTypeFromUnknown(
            eventTypeId,
            row.EVENT_TYPE_NAME ?? row.eventType ?? row.type,
          );

        const matchingSubEvents = subEventRows
          .filter(
            (se) =>
              String(se.EVENT_ID ?? se.event_id ?? se.eventId ?? '') === eventId,
          )
          .map((se, sIdx) => normalizeSubEventRow(se, sIdx));

        const mapping = mappings.find(
          (m) => String(m.eventId) === eventId,
        );
        const mappedRoleMeta = mapping
          ? roleById.get(String(mapping.roleId))
          : undefined;
        const isOwner =
          Boolean(userId) && Boolean(ownerUserId) && String(ownerUserId) === String(userId);
        const resolvedRoleKind: RoleKind =
          mapping?.roleKind ??
          mappedRoleMeta?.roleKind ??
          (isOwner ? 'HOST' : 'HOST');
        const resolvedRoleLabel =
          mapping?.roleType ||
          mappedRoleMeta?.roleType ||
          resolvedRoleKind;

        const firstSub = matchingSubEvents[0];
        const dates =
          String(row.DATES ?? row.dates ?? '') ||
          (firstSub?.date ? firstSub.date : 'Upcoming');
        const city =
          String(row.CITY ?? row.city ?? '') ||
          String(firstSub?.venueArea ?? '');
        const venue =
          String(row.VENUE ?? row.venue ?? '') ||
          String(firstSub?.venueArea ?? '');

        const template: EventTemplate = {
          eventId,
          eventTypeId,
          ownerUserId,
          roleId: mapping ? Number(mapping.roleId) || undefined : mappedRoleMeta?.roleId,
          roleKind: resolvedRoleKind,
          roleLabel: resolvedRoleLabel,
          type,
          label: matchedEventType?.eventTypeName || EVENT_TYPE_LABEL[type],
          title: String(
            row.EVENT_NAME ?? row.event_name ?? row.eventName ?? row.title ?? `Event #${eventId}`,
          ),
          dates,
          city,
          venue,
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

  fetchInvitedEvents: async () => {
    try {
      const res = await apiClient.get<unknown>(ENDPOINTS.invitations.list);
      const list = Array.isArray(res)
        ? res
        : res && typeof res === 'object'
          ? ((res as Record<string, unknown>).invitations ??
            (res as Record<string, unknown>).events ??
            (res as Record<string, unknown>).rows ??
            [])
          : [];

      if (!Array.isArray(list)) return [];
      return list
        .filter((item): item is Record<string, unknown> =>
          Boolean(item && typeof item === 'object'),
        )
        .map((row, idx): InvitedEvent => {
          const eventId = row.EVENT_ID ?? row.event_id ?? row.eventId ?? row.id;
          const guestDetailId =
            row.GUEST_DETAIL_ID ?? row.guest_detail_id ?? row.guestDetailId;
          return {
            id: String(guestDetailId ?? eventId ?? idx + 1),
            eventId:
              eventId !== undefined && eventId !== null
                ? String(eventId)
                : undefined,
            eventName: String(
              row.EVENT_NAME ?? row.event_name ?? row.eventName ?? row.title ?? 'Event Invitation',
            ),
            subEventName:
              typeof (row.SUB_EVENT_NAME ?? row.sub_event_name ?? row.subEventName) === 'string'
                ? String(row.SUB_EVENT_NAME ?? row.sub_event_name ?? row.subEventName)
                : undefined,
            date:
              typeof (row.EVENT_DATE ?? row.event_date ?? row.date) === 'string'
                ? String(row.EVENT_DATE ?? row.event_date ?? row.date)
                : undefined,
            city:
              typeof (row.CITY ?? row.city) === 'string'
                ? String(row.CITY ?? row.city)
                : undefined,
            venue:
              typeof (row.VENUE_PLACE ?? row.venue_place ?? row.venue) === 'string'
                ? String(row.VENUE_PLACE ?? row.venue_place ?? row.venue)
                : undefined,
            hostName:
              typeof (row.HOST_NAME ?? row.host_name ?? row.hostName) === 'string'
                ? String(row.HOST_NAME ?? row.host_name ?? row.hostName)
                : undefined,
            rsvpStatus: String(
              row.RSVP_STATUS ?? row.rsvp_status ?? row.rsvpStatus ?? 'PENDING',
            ),
            guestDetailId:
              guestDetailId !== undefined && guestDetailId !== null
                ? String(guestDetailId)
                : undefined,
          };
        });
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return [];
      throw err;
    }
  },

  createEvents: async (eventsInput) => {
    const wrapped: CreateEventsInputWithUser =
      eventsInput &&
      typeof eventsInput === 'object' &&
      !Array.isArray(eventsInput) &&
      'events' in eventsInput
        ? eventsInput
        : { events: eventsInput };

    const drafts = Array.isArray(wrapped.events)
      ? wrapped.events
      : [wrapped.events];
    const numericUserId = Number(wrapped.userId) || 0;

    // Dynamically resolve the HOST role ID from /roles (no static fallback)
    const [roles, backendEventTypes] = await Promise.all([
      httpUtsavApi.fetchRoles(),
      httpUtsavApi.fetchEventTypes().catch(() => [] as EventTypeMasterItem[]),
    ]);
    const hostRole = roles.find(
      (r) =>
        r.roleType.trim().toUpperCase() === 'HOST' ||
        r.roleKind === 'HOST',
    );
    if (!hostRole || !Number.isFinite(hostRole.roleId) || hostRole.roleId <= 0) {
      throw new ApiError({
        message: 'HOST role is not configured in /roles.',
        status: 400,
        code: 'HOST_ROLE_NOT_FOUND',
      });
    }
    const hostRoleId = hostRole.roleId;

    const createdKeys: string[] = [];
    const fallbackCreatedMap: EventTemplatesMap = {};

    for (const draft of drafts) {
      const matchedType =
        (draft.eventTypeId
          ? backendEventTypes.find((t) => t.eventTypeId === draft.eventTypeId)
          : undefined) ||
        backendEventTypes.find((t) => t.typeKey === draft.typeKey);
      const fallbackTypeKey = (draft.typeKey as EventTypeKey | undefined) ?? 'WEDDING';
      const eventTypeId =
        draft.eventTypeId ??
        matchedType?.eventTypeId ??
        EVENT_TYPE_KEY_TO_ID[fallbackTypeKey] ??
        1;
      const createdRaw = await apiClient.post<unknown>(ENDPOINTS.events.list, {
        EVENT_NAME: draft.title.trim(),
        EVENT_TYPE_ID: eventTypeId,
        USER_ID: numericUserId,
      });

      const createdObj = unwrapRecord(createdRaw);
      const rawEventId =
        typeof createdRaw === 'number' || typeof createdRaw === 'string'
          ? createdRaw
          : (createdObj.EVENT_ID ??
            createdObj.event_id ??
            createdObj.eventId ??
            createdObj.id);
      const createdEventIdNum = Number(rawEventId);
      if (
        rawEventId === undefined ||
        rawEventId === null ||
        String(rawEventId).trim() === '' ||
        (Number.isFinite(createdEventIdNum) && createdEventIdNum <= 0)
      ) {
        throw new ApiError({
          message: 'POST /events did not return a valid EVENT_ID.',
          status: 500,
          code: 'MISSING_EVENT_ID',
          details: createdRaw,
        });
      }
      const resolvedEventIdForFk =
        Number.isFinite(createdEventIdNum) && createdEventIdNum > 0
          ? createdEventIdNum
          : String(rawEventId).trim();
      const createdKey = String(resolvedEventIdForFk);
      createdKeys.push(createdKey);

      // Map creator to HOST role in USER_EVENT_ROLE_MAPPING + full rights in USER_RIGHTS_MASTER
      if (
        numericUserId > 0 &&
        Number.isFinite(createdEventIdNum) &&
        createdEventIdNum > 0
      ) {
        try {
          await httpUtsavApi.createUserEventRoleMapping({
            userId: numericUserId,
            roleId: hostRoleId,
            eventId: createdEventIdNum,
            isActive: true,
          });
        } catch (err) {
          // Ignore duplicate mapping (409) if backend already created the mapping
          if (!(err instanceof ApiError && err.status === 409)) {
            throw err;
          }
        }

        try {
          await httpUtsavApi.createUserRights({
            user_id: numericUserId,
            event_id: createdEventIdNum,
            is_view: true,
            is_add: true,
            is_edit: true,
            is_delete: true,
            is_special: true,
          });
        } catch (err) {
          if (err instanceof ApiError && err.status === 404) {
            if (__DEV__) {
              console.warn(
                '[CreateEvent] /user-rights endpoint returned 404; skipping user rights insert and continuing to sub-events.',
              );
            }
          } else if (!(err instanceof ApiError && err.status === 409)) {
            throw err;
          }
        }
      }

      const createdSubEvents: SubEvent[] = [];
      const subEventsToCreate = draft.subEvents || [];

      if (subEventsToCreate.length > 0) {
        for (const [subIdx, se] of subEventsToCreate.entries()) {
          const eventDate = toIsoDateString(se.eventDate || draft.dates);
          const fromDate = toIsoDateString(se.fromDate || eventDate);
          const toDate = toIsoDateString(se.toDate || eventDate);
          const venuePlace = (
            se.venueArea ||
            draft.venue ||
            'Main Venue'
          ).trim();
          const cityName = (se.city || draft.city || '').trim();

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
          if (!normalized.name || normalized.name.startsWith('Sub-Event ')) {
            normalized.name = fallbackLabel;
          }
          createdSubEvents.push(normalized);
        }
      }

      const firstCreatedSub = createdSubEvents[0];
      const firstDraftSub = subEventsToCreate[0];
      const resolvedTypeKey = matchedType?.typeKey ?? fallbackTypeKey;
      fallbackCreatedMap[createdKey] = {
        eventId: createdKey,
        eventTypeId,
        ownerUserId: numericUserId ? String(numericUserId) : undefined,
        roleId: hostRoleId,
        roleKind: 'HOST',
        roleLabel: 'HOST',
        type: resolvedTypeKey,
        label: matchedType?.eventTypeName || EVENT_TYPE_LABEL[resolvedTypeKey],
        title: draft.title.trim(),
        dates:
          (draft.dates || '').trim() ||
          firstCreatedSub?.date ||
          firstDraftSub?.eventDate ||
          'Upcoming',
        city:
          (draft.city || '').trim() ||
          firstDraftSub?.city ||
          '',
        venue:
          (draft.venue || '').trim() ||
          firstCreatedSub?.venueArea ||
          firstDraftSub?.venueArea ||
          '',
        subEvents: createdSubEvents,
      };
    }

    const latestTemplates = await httpUtsavApi
      .fetchEventTemplates(wrapped.userId ? String(wrapped.userId) : undefined)
      .catch(() => ({} as EventTemplatesMap));

    const mergedTemplates: EventTemplatesMap = {
      ...fallbackCreatedMap,
      ...latestTemplates,
    };

    return {
      createdKeys,
      eventTemplates: mergedTemplates,
    };
  },

  updateEventTemplate: ({ eventKey, typeKey, ...updates }) =>
    apiClient.patch<EventTemplatesMap>(
      ENDPOINTS.events.byId(eventKey || typeKey || ''),
      {
        EVENT_NAME: updates.title,
        CITY: updates.city,
        VENUE_PLACE: updates.venue,
        DATES: updates.dates,
        typeKey,
        ...updates,
      },
    ),

  deleteEvent: async (eventKey) => {
    const res = await apiClient.delete<unknown>(ENDPOINTS.events.byId(eventKey));
    if (
      res &&
      typeof res === 'object' &&
      'eventTemplates' in res &&
      (res as Record<string, unknown>).eventTemplates &&
      typeof (res as Record<string, unknown>).eventTemplates === 'object'
    ) {
      const legacy = res as {
        deletedKey?: string | null;
        fallbackKey?: string;
        eventTemplates: EventTemplatesMap;
      };
      return {
        deletedKey: legacy.deletedKey ?? eventKey,
        fallbackKey: legacy.fallbackKey ?? Object.keys(legacy.eventTemplates)[0] ?? '',
        eventTemplates: legacy.eventTemplates,
      };
    }

    const latest = await httpUtsavApi
      .fetchEventTemplates()
      .catch(() => ({} as EventTemplatesMap));
    const nextTemplates = { ...latest };
    delete nextTemplates[eventKey];
    const fallbackKey = Object.keys(nextTemplates)[0] ?? '';

    return {
      deletedKey: eventKey,
      fallbackKey,
      eventTemplates: nextTemplates,
    };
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
    const eventTemplates = await httpUtsavApi
      .fetchEventTemplates()
      .catch(() => ({} as EventTemplatesMap));
    const households = await httpUtsavApi
      .fetchHouseholds()
      .catch(() => [] as Household[]);

    return {
      created,
      eventTemplates,
      households,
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
    const eventTemplates = await httpUtsavApi
      .fetchEventTemplates()
      .catch(() => ({} as EventTemplatesMap));
    return {
      updated: normalizeSubEventRow(unwrapRecord(raw), 0),
      eventTemplates,
    };
  },

  deleteSubEvent: async ({ subEventId }) => {
    await apiClient.delete<unknown>(ENDPOINTS.subEvents.byId(subEventId));
    const eventTemplates = await httpUtsavApi
      .fetchEventTemplates()
      .catch(() => ({} as EventTemplatesMap));
    const households = await httpUtsavApi
      .fetchHouseholds()
      .catch(() => [] as Household[]);
    return {
      deletedId: subEventId,
      eventTemplates,
      households,
    };
  },

  fetchHouseholds: () => apiClient.get<Household[]>(ENDPOINTS.households.list),

  addHousehold: (payload) =>
    apiClient.post<Household[]>(ENDPOINTS.households.list, payload),

  updateHousehold: ({ hhId, updates }) =>
    apiClient.patch<Household[]>(ENDPOINTS.households.byId(hhId), updates),

  deleteHousehold: (hhId) =>
    apiClient.delete<DeleteHouseholdResponse>(ENDPOINTS.households.byId(hhId)),

  toggleHouseholdStay: (hhId) =>
    apiClient.patch<Household[]>(ENDPOINTS.households.toggleStay(hhId)),

  toggleHouseholdRsvp: ({ hhId, seId }) =>
    apiClient.patch<Household[]>(ENDPOINTS.households.toggleRsvp(hhId, seId)),

  scanHouseholdDocument: ({ hhId, docType }) =>
    apiClient.post<Household[]>(ENDPOINTS.households.scanDocument(hhId), {
      docType,
    }),

  addHouseholdGuests: ({ hhId, guests }) =>
    apiClient.post<Household[]>(ENDPOINTS.households.guests(hhId), { guests }),

  updateHouseholdGuest: ({ hhId, memberIndex, updates }) =>
    apiClient.patch<Household[]>(
      ENDPOINTS.households.guestByIndex(hhId, memberIndex),
      updates,
    ),

  deleteHouseholdGuest: ({ hhId, memberIndex }) =>
    apiClient.delete<Household[]>(
      ENDPOINTS.households.guestByIndex(hhId, memberIndex),
    ),

  fetchPickupTrips: () =>
    apiClient.get<PickupTrip[]>(ENDPOINTS.operations.trips),

  dispatchPickupTrip: ({ tripId, driverName, driverPhone, plateNo }) =>
    apiClient.patch<PickupTrip[]>(ENDPOINTS.operations.dispatchTrip(tripId), {
      driverName,
      driverPhone,
      plateNo,
    }),

  addPickupTrip: (trip) =>
    apiClient.post<PickupTrip[]>(ENDPOINTS.operations.trips, trip),

  updatePickupTrip: ({ tripId, updates }) =>
    apiClient.patch<PickupTrip[]>(
      ENDPOINTS.operations.tripById(tripId),
      updates,
    ),

  deletePickupTrip: (tripId) =>
    apiClient.delete<PickupTrip[]>(ENDPOINTS.operations.tripById(tripId)),

  fetchRooms: () => apiClient.get<RoomItem[]>(ENDPOINTS.operations.rooms),

  assignRoomToHousehold: ({ roomId, household }) =>
    apiClient.patch<RoomItem[]>(ENDPOINTS.operations.assignRoom(roomId), {
      householdId: household.id,
    }),

  fetchVendors: () => apiClient.get<VendorItem[]>(ENDPOINTS.vendors.list),

  toggleVendorTask: (vendorId) =>
    apiClient.patch<VendorItem[]>(ENDPOINTS.vendors.toggleTask(vendorId)),

  addVendor: (payload) =>
    apiClient.post<AddVendorResponse>(ENDPOINTS.vendors.list, payload),

  updateVendor: ({ vendorId, ...updates }) =>
    apiClient.patch<VendorItem[]>(ENDPOINTS.vendors.byId(vendorId), updates),

  fetchVehicles: () => apiClient.get<VehicleItem[]>(ENDPOINTS.operations.vehicles),

  addVehicle: (vehicle) =>
    apiClient.post<VehicleItem[]>(ENDPOINTS.operations.vehicles, vehicle),

  updateVehicle: ({ vehicleId, updates }) =>
    apiClient.patch<VehicleItem[]>(
      ENDPOINTS.operations.vehicleById(vehicleId),
      updates,
    ),

  deleteVehicle: (vehicleId) =>
    apiClient.delete<VehicleItem[]>(
      ENDPOINTS.operations.vehicleById(vehicleId),
    ),
};
