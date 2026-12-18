import type { RegisterInput } from '@/schemas/auth.schema';
import type { HostEventInput } from '@/schemas/event.schema';
import type {
  AuthPurpose,
  DietType,
  EventTemplatesMap,
  GenderType,
  GuestType,
  Household,
  InvitationType,
  PickupTrip,
  PrimaryIntent,
  RoleKind,
  RoleMasterItem,
  RoomItem,
  SubEvent,
  TripDirection,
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
  countryCode?: string;
  mobile: string;
  password: string;
}

export interface AuthSessionResponse {
  token: string;
  user: UserSession;
  role: RoleKind;
}

export interface RegisterResponse {
  otpPreview?: string;
  expiresInSec: number;
  user: UserSession;
  role: RoleKind;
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
  name: string;
  date: string;
  time: string;
  venueArea: string;
  dress: string;
  expectedPax?: number;
  meals: string[];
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

export interface CreateEventsResponse {
  createdKeys: string[];
  eventTemplates: EventTemplatesMap;
  households: Household[];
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

  sendOtp(payload: SendOtpPayload): Promise<SendOtpResponse>;
  verifyOtp(payload: VerifyOtpPayload): Promise<AuthSessionResponse>;
  loginWithPassword(payload: LoginPasswordPayload): Promise<AuthSessionResponse>;
  registerUser(payload: RegisterInput): Promise<RegisterResponse>;

  fetchEventTemplates(): Promise<EventTemplatesMap>;
  createEvents(
    eventsInput: HostEventInput | HostEventInput[],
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
