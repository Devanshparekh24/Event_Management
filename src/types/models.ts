export type EventTypeKey =
  | 'WEDDING'
  | 'ANNIVERSARY'
  | 'BIRTHDAY'
  | 'HOUSEWARMING';

export type MealOption =
  | 'Breakfast'
  | 'Lunch'
  | 'Hi-Tea'
  | 'Dinner'
  | 'Late-Night Snacks'
  | string;

export interface ServiceBudget {
  category: string;
  amount: number;
}

export interface SubEvent {
  id: string;
  name: string;
  date: string;
  time: string;
  endTime?: string;
  venueArea?: string;
  dress: string;
  meals: MealOption[];
  expectedPax?: number;
  invitedHouseholdIds: string[];
  serviceBudgets?: ServiceBudget[];
}

export interface EventTemplate {
  type: EventTypeKey;
  label: string;
  title: string;
  dates: string;
  city: string;
  venue: string;
  subEvents: SubEvent[];
}

export type EventTemplatesMap = Record<string, EventTemplate>;

export interface EventListItem extends EventTemplate {
  key: string;
}

export type GuestType = 'INDIVIDUAL' | 'FAMILY_GROUP' | 'FRIEND_GROUP';
export type StayType = 'RESIDING' | 'VISITING';
export type InvitationType = 'Family' | 'Friend' | 'Other';
export type IdStatus = 'VERIFIED' | 'PARTIAL' | 'PENDING' | 'NOT_REQ';
export type GenderType = 'M' | 'F' | 'Other';
export type DietType = 'Regular Veg' | 'Jain' | 'Non-Veg';

export interface GuestMember {
  id?: string;
  name: string;
  phone?: string;
  age: number;
  gender: GenderType;
  bracket: 'Child' | 'Adult' | 'Senior' | string;
  diet: DietType | string;
  idMasked: string | null;
}

export interface GuestTicket {
  pnr: string;
  carrier: string;
  route: string;
  arrival?: string;
  departure?: string;
  status: string;
}

export interface Household {
  id: string;
  groupName: string;
  captain: string;
  phone: string;
  originCity: string;
  paxCount: number;
  stayType: StayType;
  guestType: GuestType;
  invitationType: InvitationType;
  invitationNote: string;
  rsvpConfirmed: boolean;
  subEventRsvps: Record<string, boolean>;
  outboundTicket: GuestTicket | null;
  returnTicket: GuestTicket | null;
  idStatus: IdStatus;
  roomIds: string[];
  pickupTripId: string | null;
  members: GuestMember[];
}

export type TripDirection = 'ARRIVAL PICKUP' | 'DEPARTURE DROP';

export interface PickupTrip {
  id: string;
  batchCode: string;
  direction: TripDirection;
  hub: string;
  tripDate: string;
  tripTime: string;
  window: string;
  liveStatus: string;
  liveColor: 'emerald' | 'amber' | string;
  paxCount: number;
  vehicleId: string;
  vehicle: string;
  householdIds: string[];
  createdBy: string;
  driverName: string;
  driverPhone: string;
  plateNo: string;
  dispatched: boolean;
}

export interface RoomItem {
  id: string;
  wing: string;
  floor: string;
  roomNo: string;
  category: string;
  capacity: number;
  assignedHouseholdId: string | null;
  assignedPax: number;
  hasSenior: boolean;
}

export type VehicleCategory =
  | 'SUV / MPV'
  | 'Tempo Traveller'
  | 'Luxury Sedan'
  | 'Coach / Bus';

export type VehicleFuelType = 'Diesel' | 'Petrol' | 'CNG' | 'EV';
export type VehicleAcType = 'Dual AC' | 'Climate Control' | 'Standard AC' | 'Non-AC';
export type VehicleStatus = 'AVAILABLE' | 'ON_TRIP' | 'MAINTENANCE';

export interface VehicleItem {
  id: string;
  name: string;
  category: VehicleCategory | string;
  plateNo: string;
  seats: number;
  fuelType: VehicleFuelType | string;
  acType: VehicleAcType | string;
  color: string;
  luggageCapacity: string;
  driverName: string;
  driverPhone: string;
  ownerAgency: string;
  status: VehicleStatus;
  notes?: string;
}

export interface VendorItem {
  id: string;
  category: string;
  services: string[];
  name: string;
  contact: string;
  phone: string;
  city: string;
  scope: string;
  quote: number;
  paid: number;
  task: string;
  due: string;
  done: boolean;
}

export type PrimaryIntent = 'HOST_AND_GUEST' | 'GUEST_INVITE' | 'VENDOR_PARTNER';
export type AuthPurpose = 'LOGIN' | 'REGISTER';
export type RoleKind = 'HOST' | 'GUEST' | 'VENDOR';
export type ThemePreference = 'light' | 'dark' | 'system';

export interface RoleMasterItem {
  roleId: number;
  roleType: string;
  isActive: boolean;
  roleKind?: RoleKind;
}

export interface UserSession {
  name: string;
  phone: string;
  email?: string;
  city: string;
  role?: RoleKind;
  verified: boolean;
}

export interface RegFlowState {
  step: 'DETAILS' | 'OTP' | 'VERIFIED' | string;
  purpose: AuthPurpose;
  fullName: string;
  countryCode: string;
  mobile: string;
  email: string;
  city: string;
  primaryIntent: PrimaryIntent;
  generatedOtp: string;
  enteredOtp: string[];
}

export type ToastType = 'success' | 'amber' | 'rose' | string;

export interface ToastState {
  visible: boolean;
  message: string;
  type: ToastType;
}

export interface DashboardMetrics {
  totalPax: number;
  residingPax: number;
  visitingPax: number;
  ticketsLinked: number;
  returnPendingGroups: number;
  idsVerifiedPax: number;
  idsPendingPax: number;
  allottedRooms: number;
  totalRooms: number;
}
