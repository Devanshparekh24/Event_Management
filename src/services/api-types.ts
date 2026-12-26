import type { RegisterInput } from "@/schemas/auth.schema";
import type { HostEventInput } from "@/schemas/event.schema";
import type {
  AuthPurpose,
  DietType,
  EventTemplatesMap,
  EventTypeMasterItem,
  GenderType,
  GuestType,
  Household,
  InvitationType,
  PrimaryIntent,
  RoleKind,
  RoleMasterItem,
  RoleScreenAccessItem,
  ScreenAccessRights,
  ScreenMasterItem,
  SubEvent,
  SubEventCatalogItem,
  TripDirection,
  UserEventMappingItem,
  UserEventRoleMappingItem,
  UserEventScreenMappingItem,
  UserSession,
} from "@/types/models";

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
  user: UserSession;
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
  existingMembers?: Household["members"];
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
export interface CreateUserEventMappingPayload {
  USER_ID: number;
  EVENT_ID: number;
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
export interface UtsavApiService {
  fetchRoles(): Promise<RoleMasterItem[]>;
  fetchUserById(userId: string | number): Promise<UserSession | null>;
  fetchEventTypes(): Promise<EventTypeMasterItem[]>;
  fetchSubEvents(): Promise<SubEventCatalogItem[]>;
  fetchUserEventRoleMappings(
    userId?: string | number | null,
  ): Promise<UserEventRoleMappingItem[]>;
  createUserEventRoleMapping(
    payload: CreateUserEventRoleMappingPayload,
  ): Promise<UserEventRoleMappingItem>;
  fetchUserEventMappings(
    userId?: string | number | null,
  ): Promise<UserEventMappingItem[]>;
  createUserEventMapping(
    payload: CreateUserEventMappingPayload,
  ): Promise<UserEventMappingItem>;
  fetchUserEventScreenMappings(params?: {
    userId?: string | number | null;
    eventId?: string | number | null;
  }): Promise<UserEventScreenMappingItem[]>;
  fetchScreens(): Promise<ScreenMasterItem[]>;
  fetchRoleScreenAccess(
    roleId?: string | number | null,
  ): Promise<RoleScreenAccessItem[]>;
  fetchEventRights?(payload: {
    eventId: string | number;
    roleId?: number | null;
    roleKind?: RoleKind;
  }): Promise<Record<string, ScreenAccessRights>>;

  sendOtp(payload: SendOtpPayload): Promise<SendOtpResponse>;
  verifyOtp(payload: VerifyOtpPayload): Promise<AuthSessionResponse>;
  loginWithPassword(
    payload: LoginPasswordPayload,
  ): Promise<AuthSessionResponse>;
  registerUser(payload: RegisterInput): Promise<RegisterResponse>;

  fetchEventTemplates(userId?: string | null): Promise<EventTemplatesMap>;
  createEvents(
    eventsInput: HostEventInput | HostEventInput[] | CreateEventsInputWithUser,
  ): Promise<CreateEventsResponse>;
  updateEventTemplate(payload: {
    eventKey?: string;
    typeKey?: HostEventInput["typeKey"];
    title: string;
    eventTypeId?: number;
    userId?: string | number | null;
    city?: string;
    dates?: string;
    venue?: string;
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
}
