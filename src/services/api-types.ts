import type { RegisterInput } from '@/schemas/auth.schema';
import type { HostEventInput } from '@/schemas/event.schema';
import type {
  AuthPurpose,
  DietType,
  EventTemplatesMap,
  EventTypeMasterItem,
  GenderType,
  GuestType,
  Household,
  InvitationType,
  InvitedEvent,
  PickupTrip,
  PrimaryIntent,
  RoleKind,
  RoleMasterItem,
  RoomItem,
  ScreenAccessRights,
  SubEvent,
  SubEventCatalogItem,
  TripDirection,
  UserEventRoleMappingItem,
  UserRightsItem,
  UserSession,
  VehicleItem,
  VendorItem,
} from '@/types/models';

export interface SendOtpPayload {
  countryCode: string;
  mobile: string;
  purpose: AuthPurpose;
}

export interface SendOtpResponse {
  otpPreview?: string;
  expiresInSec: number;
}

export interface VerifyOtpPayload {
  countryCode: string;
  mobile: string;
  code: string;
  purpose: AuthPurpose;
  fullName?: string;
  email?: string;
  city?: string;
  primaryIntent?: PrimaryIntent;
}

export interface LoginPasswordPayload {
  mobile: string;
  password: string;
}

export interface AuthSessionResponse {
  token: string;
  user: UserSession;
}

export interface UserErrorLogPayload {
  error_id?: number;
  screen_name: string;
  function_name: string;
  file_name: string;
  line_number: number;
  error_message: string;
  error_stack: string;
  error_type: string;
  is_fatal: boolean;
  user_id?: number;
  device_info: Record<string, unknown>;
  app_version: string;
  platform: string;
  created_at?: string;
}

export interface RegisterResponse {
  otpPreview?: string;
  expiresInSec: number;
  user: UserSession
}

export interface HouseholdMemberDraft {
  name: string;
  phone?: string;
  age?: number | string;
  gender?: GenderType;
  diet?: DietType | string;
  idVerified?: boolean;
}
export interface HouseholdDraftPayload {
  guestType?: GuestType;
  groupName?: string;
  captain?: string;
  guestName?: string;
  phone?: string;
  paxCount?: number;
  age?: number;
  gender?: GenderType;
  diet?: DietType | string;
  members?: HouseholdMemberDraft[];
  invitationType?: InvitationType;
  invitationNote?: string;
  existingMembers?: Household['members'];
}
export interface SubEventDraft {
  eventId?: number;
  venuePlace: string;
  city: string;
  eventDate: string;
  fromDate: string;
  toDate: string;
}
export interface PickupTripDraft {
  batchCode: string;
  direction?: TripDirection;
  hub: string;
  tripDate: string;
  tripTime: string;
  vehicleId?: string;
  vehicle: string;
  householdIds: string[];
  createdBy: string;
}
export interface CreateUserEventRoleMappingPayload {
  userId: number;
  roleId: number;
  eventId: number;
  isActive?: boolean;
}
export interface CreateUserRightsPayload {
  user_id: number;
  event_id: number;
  is_view: boolean;
  is_add: boolean;
  is_edit: boolean;
  is_delete: boolean;
  is_special: boolean;
}
export interface CreateEventsInputWithUser {
  events: HostEventInput | HostEventInput[];
  userId?: string | number | null;
}
export interface CreateEventsResponse {
  createdKeys: string[];
  eventTemplates: EventTemplatesMap;
  households?: Household[];
}
export interface DeleteEventResponse {
  deletedKey: string | null;
  fallbackKey: string;
  eventTemplates: EventTemplatesMap;
}
export interface AddSubEventResponse {
  created: SubEvent;
  eventTemplates: EventTemplatesMap;
  households: Household[];
}
export interface UpdateSubEventResponse {
  updated: SubEvent | null;
  eventTemplates: EventTemplatesMap;
}
export interface DeleteSubEventResponse {
  deletedId: string;
  eventTemplates: EventTemplatesMap;
  households: Household[];
}
export interface DeleteHouseholdResponse {
  households: Household[];
  rooms: RoomItem[];
}
export interface AddVendorResponse {
  created: VendorItem;
  vendors: VendorItem[];
}
export interface UtsavApiService {
  fetchRoles(): Promise<RoleMasterItem[]>;
  fetchEventTypes(): Promise<EventTypeMasterItem[]>;
  fetchSubEvents(): Promise<SubEventCatalogItem[]>;
  fetchUserEventRoleMappings(
    userId?: string | number | null,
  ): Promise<UserEventRoleMappingItem[]>;
  createUserEventRoleMapping(
    payload: CreateUserEventRoleMappingPayload,
  ): Promise<UserEventRoleMappingItem>;
  fetchUserRights(
    userId?: string | number | null,
  ): Promise<UserRightsItem[]>;
  createUserRights(payload: CreateUserRightsPayload): Promise<UserRightsItem>;
  fetchEventRights?(payload: {
    eventId: string | number;
    roleId?: number | null;
    roleKind?: RoleKind;
  }): Promise<Record<string, ScreenAccessRights>>;

  sendOtp(payload: SendOtpPayload): Promise<SendOtpResponse>;
  verifyOtp(payload: VerifyOtpPayload): Promise<AuthSessionResponse>;
  loginWithPassword(payload: LoginPasswordPayload): Promise<AuthSessionResponse>;
  registerUser(payload: RegisterInput): Promise<RegisterResponse>;

  fetchEventTemplates(userId?: string | null): Promise<EventTemplatesMap>;
  fetchInvitedEvents(): Promise<InvitedEvent[]>;
  createEvents(
    eventsInput:
      | HostEventInput
      | HostEventInput[]
      | CreateEventsInputWithUser,
  ): Promise<CreateEventsResponse>;
  updateEventTemplate(payload: {
    eventKey?: string;
    typeKey?: HostEventInput['typeKey'];
    title: string;
    city: string;
    dates: string;
    venue: string;
  }): Promise<EventTemplatesMap>;
  deleteEvent(eventKey: string): Promise<DeleteEventResponse>;
  addSubEvent(payload: {
    typeKey: string;
    subEvent: SubEventDraft;
  }): Promise<AddSubEventResponse>;
  updateSubEvent(payload: {
    typeKey: string;
    subEventId: string;
    updates: Partial<SubEventDraft>;
  }): Promise<UpdateSubEventResponse>;
  deleteSubEvent(payload: {
    typeKey: string;
    subEventId: string;
  }): Promise<DeleteSubEventResponse>;

  fetchHouseholds(): Promise<Household[]>;
  addHousehold(payload: HouseholdDraftPayload): Promise<Household[]>;
  updateHousehold(payload: {
    hhId: string;
    updates: HouseholdDraftPayload;
  }): Promise<Household[]>;
  deleteHousehold(hhId: string): Promise<DeleteHouseholdResponse>;
  toggleHouseholdStay(hhId: string): Promise<Household[]>;
  toggleHouseholdRsvp(payload: {
    hhId: string;
    seId: string;
  }): Promise<Household[]>;
  scanHouseholdDocument(payload: {
    hhId: string;
    docType: 'TICKET' | 'ID_CARD' | string;
  }): Promise<Household[]>;
  addHouseholdGuests(payload: {
    hhId: string;
    guests: HouseholdMemberDraft[];
  }): Promise<Household[]>;
  updateHouseholdGuest(payload: {
    hhId: string;
    memberIndex: number;
    updates: HouseholdMemberDraft;
  }): Promise<Household[]>;
  deleteHouseholdGuest(payload: {
    hhId: string;
    memberIndex: number;
  }): Promise<Household[]>;

  fetchPickupTrips(): Promise<PickupTrip[]>;
  dispatchPickupTrip(payload: {
    tripId: string;
    driverName: string;
    driverPhone: string;
    plateNo: string;
  }): Promise<PickupTrip[]>;
  addPickupTrip(trip: PickupTripDraft): Promise<PickupTrip[]>;
  updatePickupTrip(payload: {
    tripId: string;
    updates: PickupTripDraft;
  }): Promise<PickupTrip[]>;
  deletePickupTrip(tripId: string): Promise<PickupTrip[]>;

  fetchRooms(): Promise<RoomItem[]>;
  assignRoomToHousehold(payload: {
    roomId: string;
    household: Household;
  }): Promise<RoomItem[]>;

  fetchVendors(): Promise<VendorItem[]>;
  toggleVendorTask(vendorId: string): Promise<VendorItem[]>;
  addVendor(payload: {
    category: string;
    services?: string[];
    name: string;
    contact?: string;
    phone?: string;
    city?: string;
    quote: number;
  }): Promise<AddVendorResponse>;
  updateVendor(payload: {
    vendorId: string;
    name: string;
    contact: string;
    phone: string;
    city: string;
    quote: number;
    services: string[];
  }): Promise<VendorItem[]>;

  fetchVehicles(): Promise<VehicleItem[]>;
  addVehicle(vehicle: Omit<VehicleItem, 'id'>): Promise<VehicleItem[]>;
  updateVehicle(payload: {
    vehicleId: string;
    updates: Partial<VehicleItem>;
  }): Promise<VehicleItem[]>;
  deleteVehicle(vehicleId: string): Promise<VehicleItem[]>;
}
