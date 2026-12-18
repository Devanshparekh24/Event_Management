import { apiClient, setAuthToken } from '@/services/api-client';
import type {
  AddSubEventResponse,
  AddVendorResponse,
  AuthSessionResponse,
  CreateEventsResponse,
  DeleteEventResponse,
  DeleteHouseholdResponse,
  DeleteSubEventResponse,
  RegisterResponse,
  SendOtpResponse,
  UpdateSubEventResponse,
  UtsavApiService,
} from '@/services/api-types';
import { ENDPOINTS } from '@/services/endpoints';
import type {
  EventTemplatesMap,
  Household,
  PickupTrip,
  RoleKind,
  RoleMasterItem,
  RoomItem,
  UserSession,
  VehicleItem,
  VendorItem,
} from '@/types/models';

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

  const token = String(
    root.token ?? root.accessToken ?? root.access_token ?? root.jwt ?? '',
  );
  const role = resolveRoleKindFromUnknown(
    root.role ?? userObj.role ?? userObj.ROLE_TYPE ?? userObj.roleType ?? root.roleType ?? root.ROLE_TYPE,
    userObj.ROLE_ID ?? userObj.roleId ?? userObj.role_id ?? root.roleId,
  );

  const user: UserSession = {
    name: String(
      userObj.NAME ?? userObj.name ?? userObj.fullName ?? 'UtsavOps User',
    ),
    phone: String(
      userObj.MOBILE ?? userObj.mobile ?? userObj.phone ?? fallbackMobile,
    ),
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

  return { token, user, role };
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
    const cleanMobile = payload.mobile.replace(/\D/g, '') || payload.mobile.trim();
    const res = await apiClient.post<unknown>(ENDPOINTS.auth.login, {
      mobile: cleanMobile,
      password: payload.password,
    });
    const session = normalizeAuthSession(res, cleanMobile);
    if (session.token) setAuthToken(session.token);
    return session;
  },

  registerUser: (payload) =>
    apiClient.post<RegisterResponse>(ENDPOINTS.auth.register, payload),

  fetchEventTemplates: () => apiClient.get<EventTemplatesMap>(ENDPOINTS.events.list),

  createEvents: (eventsInput) =>
    apiClient.post<CreateEventsResponse>(ENDPOINTS.events.batchCreate, {
      events: Array.isArray(eventsInput) ? eventsInput : [eventsInput],
    }),

  updateEventTemplate: ({ eventKey, typeKey, ...updates }) =>
    apiClient.patch<EventTemplatesMap>(
      ENDPOINTS.events.byId(eventKey || typeKey || ''),
      { typeKey, ...updates },
    ),

  deleteEvent: (eventKey) =>
    apiClient.delete<DeleteEventResponse>(ENDPOINTS.events.byId(eventKey)),

  addSubEvent: ({ typeKey, subEvent }) =>
    apiClient.post<AddSubEventResponse>(
      ENDPOINTS.events.subEvents(typeKey),
      subEvent,
    ),

  updateSubEvent: ({ typeKey, subEventId, updates }) =>
    apiClient.patch<UpdateSubEventResponse>(
      ENDPOINTS.events.subEventById(typeKey, subEventId),
      updates,
    ),

  deleteSubEvent: ({ typeKey, subEventId }) =>
    apiClient.delete<DeleteSubEventResponse>(
      ENDPOINTS.events.subEventById(typeKey, subEventId),
    ),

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
