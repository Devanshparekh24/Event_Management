import { INITIAL_EVENT_TEMPLATES } from "@/data/event-templates";
import { INITIAL_HOUSEHOLDS } from "@/data/mock-households";
import {
  INITIAL_PICKUP_TRIPS,
  INITIAL_ROOMS,
  INITIAL_VEHICLES,
} from "@/data/mock-operations";
import { INITIAL_VENDORS } from "@/data/mock-vendors";
import { ApiError } from "@/services/api-client";
import type {
  HouseholdDraftPayload,
  UtsavApiService,
} from "@/services/api-types";
import type {
  EventTemplatesMap,
  GuestMember,
  Household,
  IdStatus,
  PickupTrip,
  PrimaryIntent,
  RoleKind,
  RoleMasterItem,
  RoomItem,
  SubEvent,
  UserSession,
  VehicleItem,
  VendorItem,
} from "@/types/models";

interface MockUserRecord {
  user: UserSession;
  role: RoleKind;
  password: string;
}

function intentToRole(intent?: PrimaryIntent): RoleKind {
  if (intent === "GUEST_INVITE") return "GUEST";
  if (intent === "VENDOR_PARTNER") return "VENDOR";
  return "HOST";
}

function normalizePhoneKey(_countryCode: string | undefined, mobile: string): string {
  const digits = mobile.replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

const mockUsers = new Map<string, MockUserRecord>([
  [
    "9876543210",
    {
      user: {
        name: "Devansh (Host)",
        phone: "9876543210",
        email: "devansh@utsavops.in",
        city: "Surat",
        role: "HOST",
        verified: true,
      },
      role: "HOST",
      password: "devansh",
    },
  ],
  [
    "9820011009",
    {
      user: {
        name: "Vikramaditya & Ananya (Host)",
        phone: "98200 11009",
        email: "host@utsavops.in",
        city: "Mumbai / Bikaner",
        role: "HOST",
        verified: true,
      },
      role: "HOST",
      password: "password123",
    },
  ],
  [
    "9825164022",
    {
      user: {
        name: "Rohan Singhania",
        phone: "98251 64022",
        email: "rohan.singhania@example.com",
        city: "Surat, Gujarat",
        role: "HOST",
        verified: true,
      },
      role: "HOST",
      password: "password123",
    },
  ],
]);

const pendingOtps = new Map<string, string>();

interface DatabaseState {
  eventTemplates: EventTemplatesMap;
  households: Household[];
  pickupTrips: PickupTrip[];
  vehicles: VehicleItem[];
  rooms: RoomItem[];
  vendors: VendorItem[];
}

const db: DatabaseState = {
  eventTemplates: structuredClone(INITIAL_EVENT_TEMPLATES),
  households: structuredClone(INITIAL_HOUSEHOLDS),
  pickupTrips: structuredClone(INITIAL_PICKUP_TRIPS),
  vehicles: structuredClone(INITIAL_VEHICLES),
  rooms: structuredClone(INITIAL_ROOMS),
  vendors: structuredClone(INITIAL_VENDORS),
};

function deriveHouseholdIdStatus(members: GuestMember[]): IdStatus {
  if (!members.length) return "PENDING";
  const verifiedCount = members.filter((m) => Boolean(m.idMasked)).length;
  if (verifiedCount === members.length) return "VERIFIED";
  if (verifiedCount > 0) return "PARTIAL";
  return "PENDING";
}

function normalizeHouseholdDraft({
  guestType = "FAMILY_GROUP",
  groupName,
  captain,
  guestName,
  phone = "",
  paxCount = 1,
  age = 30,
  gender = "M",
  diet = "Regular Veg",
  members = [],
  invitationType = "Family",
  invitationNote = "",
  existingMembers = [],
}: HouseholdDraftPayload) {
  const isIndividual = guestType === "INDIVIDUAL";
  const stamp = Date.now();
  const resolvedName = isIndividual
    ? guestName?.trim() || captain?.trim() || "Guest"
    : groupName?.trim() || "Guest Group";
  const resolvedCaptain = isIndividual
    ? resolvedName
    : captain?.trim() || resolvedName;

  const normalizedMembers: GuestMember[] = isIndividual
    ? [
        {
          id: existingMembers[0]?.id || `gm-${stamp}`,
          name: resolvedName,
          phone: phone?.trim() || "",
          age: Number.isFinite(Number(age)) ? Number(age) : 30,
          gender,
          bracket: Number(age) < 12 ? "Child" : "Adult",
          diet,
          idMasked: existingMembers[0]?.idMasked ?? null,
        },
      ]
    : (members.length
        ? members
        : [{ name: resolvedCaptain, phone, age, gender, diet }]
      ).map((m, idx) => {
        const parsedAge = Number.isFinite(Number(m.age)) ? Number(m.age) : 30;
        const prevMember = existingMembers[idx];
        return {
          id: prevMember?.id || `gm-${stamp}-${idx}`,
          name: m.name.trim(),
          phone: m.phone?.trim() || "",
          age: parsedAge,
          gender: m.gender || "M",
          bracket: parsedAge < 12 ? "Child" : "Adult",
          diet: m.diet || "Regular Veg",
          idMasked: prevMember?.idMasked ?? null,
        };
      });

  const firstPhone =
    phone?.trim() ||
    normalizedMembers.find((m) => Boolean(m.phone))?.phone ||
    "+91 98290 55110";
  const resolvedPax = isIndividual
    ? Math.max(1, Number(paxCount) || 1)
    : normalizedMembers.length;

  return {
    guestType,
    groupName: resolvedName,
    captain: resolvedCaptain,
    phone: firstPhone,
    paxCount: resolvedPax,
    invitationType,
    invitationNote:
      invitationType === "Other" ? invitationNote?.trim() || "Social" : "",
    members: normalizedMembers,
  };
}

export const mockUtsavApi: UtsavApiService = {
  async fetchRoles(): Promise<RoleMasterItem[]> {
    return [
      { roleId: 1, roleType: 'HOST', isActive: true, roleKind: 'HOST' },
      { roleId: 2, roleType: 'GUEST', isActive: true, roleKind: 'GUEST' },
      { roleId: 3, roleType: 'VENDOR', isActive: true, roleKind: 'VENDOR' },
    ];
  },

  async sendOtp({ countryCode, mobile }) {
    const key = normalizePhoneKey(countryCode, mobile);
    const code = String(Math.floor(100000 + Math.random() * 900000));
    pendingOtps.set(key, code);
    return { otpPreview: code, expiresInSec: 30 };
  },

  async verifyOtp({
    countryCode,
    mobile,
    code,
    purpose,
    fullName,
    email,
    city,
    primaryIntent,
  }) {
    const key = normalizePhoneKey(countryCode, mobile);
    const expected = pendingOtps.get(key);
    if (expected && code !== expected) {
      throw new ApiError({
        message: `Invalid OTP. Demo code is ${expected}`,
        status: 400,
        code: "INVALID_OTP",
      });
    }
    pendingOtps.delete(key);

    const existing = mockUsers.get(key);
    if (purpose === "LOGIN" && existing) {
      const verifiedUser: UserSession = { ...existing.user, verified: true };
      mockUsers.set(key, { ...existing, user: verifiedUser });
      return {
        token: `mock-jwt-${Date.now()}`,
        user: verifiedUser,
        role: existing.role,
      };
    }

    const resolvedRole = existing?.role || intentToRole(primaryIntent);
    const user: UserSession = {
      name: fullName?.trim() || existing?.user.name || "UtsavOps User",
      phone: `${countryCode} ${mobile}`.trim(),
      email: email?.trim() || existing?.user.email,
      city: city?.trim() || existing?.user.city || "Bikaner",
      role: resolvedRole,
      verified: true,
    };

    mockUsers.set(key, {
      user,
      role: resolvedRole,
      password: existing?.password || "password123",
    });

    return {
      token: `mock-jwt-${Date.now()}`,
      user,
      role: resolvedRole,
    };
  },

  async loginWithPassword({ countryCode = "+91", mobile, password }) {
    const key = normalizePhoneKey(countryCode, mobile);
    const existing = mockUsers.get(key);
    if (existing && existing.password !== password && password !== "123456") {
      throw new ApiError({
        message: "Incorrect password. Try your registered password or OTP.",
        status: 401,
        code: "INVALID_CREDENTIALS",
      });
    }

    const user: UserSession = existing?.user || {
      name: "Verified Host",
      phone: `${countryCode} ${mobile}`.trim(),
      city: "Bikaner",
      role: "HOST",
      verified: true,
    };
    const role: RoleKind = existing?.role || "HOST";

    return {
      token: `mock-jwt-${Date.now()}`,
      user,
      role,
    };
  },

  async registerUser(payload) {
    const key = normalizePhoneKey(payload.countryCode, payload.mobile);
    const role = intentToRole(payload.primaryIntent);
    const user: UserSession = {
      name: payload.fullName.trim(),
      phone: `${payload.countryCode} ${payload.mobile}`.trim(),
      email: payload.email?.trim() || undefined,
      city: payload.city.trim(),
      role,
      verified: false,
    };
    mockUsers.set(key, {
      user,
      role,
      password: payload.password,
    });
    const code = String(Math.floor(100000 + Math.random() * 900000));
    pendingOtps.set(key, code);

    return {
      otpPreview: code,
      expiresInSec: 30,
      user,
      role,
    };
  },

  async fetchEventTemplates() {
    return structuredClone(db.eventTemplates);
  },

  async createEvents(eventsInput) {
    const list = Array.isArray(eventsInput) ? eventsInput : [eventsInput];
    const stamp = Date.now();
    const createdKeys: string[] = [];
    const nextTemplates: EventTemplatesMap = { ...db.eventTemplates };

    list.forEach((ev, idx) => {
      const blueprint =
        INITIAL_EVENT_TEMPLATES[ev.typeKey] || INITIAL_EVENT_TEMPLATES.WEDDING;
      const newKey = `EVT-${stamp}-${idx + 1}`;
      createdKeys.push(newKey);

      const includeStarter = ev.includeStarterSubEvents !== false;
      const clonedSubEvents: SubEvent[] = includeStarter
        ? blueprint.subEvents.map((se, sIdx) => ({
            ...structuredClone(se),
            id: `se-${stamp}-${idx}-${sIdx}`,
          }))
        : [];

      nextTemplates[newKey] = {
        type: ev.typeKey,
        label: blueprint.label,
        title: ev.title.trim(),
        city: ev.city.trim(),
        dates: ev.dates.trim(),
        venue: ev.venue.trim(),
        subEvents: clonedSubEvents,
      };
    });

    db.eventTemplates = nextTemplates;

    if (createdKeys.some((k) => nextTemplates[k].subEvents.length > 0)) {
      db.households = db.households.map((hh) => {
        const extraRsvps: Record<string, boolean> = {};
        createdKeys.forEach((k) => {
          nextTemplates[k].subEvents.forEach((se) => {
            extraRsvps[se.id] = true;
          });
        });
        return {
          ...hh,
          subEventRsvps: { ...hh.subEventRsvps, ...extraRsvps },
        };
      });
    }

    return {
      createdKeys,
      eventTemplates: structuredClone(db.eventTemplates),
      households: structuredClone(db.households),
    };
  },

  async updateEventTemplate({ eventKey, typeKey, title, city, dates, venue }) {
    const targetKey = eventKey || typeKey || "";
    const existing = db.eventTemplates[targetKey];
    if (!existing) return structuredClone(db.eventTemplates);
    db.eventTemplates = {
      ...db.eventTemplates,
      [targetKey]: {
        ...existing,
        type: typeKey || existing.type,
        title,
        city,
        dates,
        venue,
      },
    };
    return structuredClone(db.eventTemplates);
  },

  async deleteEvent(eventKey) {
    const keys = Object.keys(db.eventTemplates);
    if (keys.length <= 1 || !db.eventTemplates[eventKey]) {
      return {
        deletedKey: null,
        fallbackKey: keys[0],
        eventTemplates: structuredClone(db.eventTemplates),
      };
    }
    const nextTemplates = { ...db.eventTemplates };
    delete nextTemplates[eventKey];
    db.eventTemplates = nextTemplates;
    const remainingKeys = Object.keys(nextTemplates);
    return {
      deletedKey: eventKey,
      fallbackKey: remainingKeys[0],
      eventTemplates: structuredClone(db.eventTemplates),
    };
  },

  async addSubEvent({ typeKey, subEvent }) {
    const newId = `se-${Date.now()}`;
    const created: SubEvent = {
      id: newId,
      ...subEvent,
      invitedHouseholdIds: db.households.map((h) => h.id),
      serviceBudgets: [
        { category: "Caterer", amount: 175000 },
        { category: "Decorator", amount: 95000 },
      ],
    };

    db.eventTemplates = {
      ...db.eventTemplates,
      [typeKey]: {
        ...db.eventTemplates[typeKey],
        subEvents: [...db.eventTemplates[typeKey].subEvents, created],
      },
    };
    db.households = db.households.map((hh) => ({
      ...hh,
      subEventRsvps: { ...hh.subEventRsvps, [newId]: true },
    }));

    return {
      created,
      eventTemplates: structuredClone(db.eventTemplates),
      households: structuredClone(db.households),
    };
  },

  async updateSubEvent({ typeKey, subEventId, updates }) {
    let updated: SubEvent | null = null;
    db.eventTemplates = {
      ...db.eventTemplates,
      [typeKey]: {
        ...db.eventTemplates[typeKey],
        subEvents: db.eventTemplates[typeKey].subEvents.map((se) => {
          if (se.id !== subEventId) return se;
          updated = { ...se, ...updates };
          return updated;
        }),
      },
    };

    return {
      updated,
      eventTemplates: structuredClone(db.eventTemplates),
    };
  },

  async deleteSubEvent({ typeKey, subEventId }) {
    db.eventTemplates = {
      ...db.eventTemplates,
      [typeKey]: {
        ...db.eventTemplates[typeKey],
        subEvents: db.eventTemplates[typeKey].subEvents.filter(
          (se) => se.id !== subEventId
        ),
      },
    };
    db.households = db.households.map((hh) => {
      if (!hh.subEventRsvps || !(subEventId in hh.subEventRsvps)) return hh;
      const nextRsvps = { ...hh.subEventRsvps };
      delete nextRsvps[subEventId];
      return { ...hh, subEventRsvps: nextRsvps };
    });

    return {
      deletedId: subEventId,
      eventTemplates: structuredClone(db.eventTemplates),
      households: structuredClone(db.households),
    };
  },

  async fetchHouseholds() {
    return structuredClone(db.households);
  },

  async addHousehold(payload) {
    const stamp = Date.now();
    const normalized = normalizeHouseholdDraft(payload);
    const isIndividual = normalized.guestType === "INDIVIDUAL";

    const created: Household = {
      id: `hh-${stamp}`,
      ...normalized,
      originCity: isIndividual ? "Direct Invite" : "Jaipur (JP)",
      stayType: "RESIDING",
      rsvpConfirmed: true,
      subEventRsvps: { se1: true, se2: true, se3: true, se4: true, se5: true },
      outboundTicket: null,
      returnTicket: null,
      idStatus: "PENDING",
      roomIds: [],
      pickupTripId: null,
    };
    db.households = [...db.households, created];
    return structuredClone(db.households);
  },

  async updateHousehold({ hhId, updates }) {
    db.households = db.households.map((hh) => {
      if (hh.id !== hhId) return hh;
      const normalized = normalizeHouseholdDraft({
        ...updates,
        existingMembers: hh.members,
      });
      return {
        ...hh,
        ...normalized,
        idStatus: deriveHouseholdIdStatus(normalized.members),
      };
    });
    return structuredClone(db.households);
  },

  async deleteHousehold(hhId) {
    db.households = db.households.filter((hh) => hh.id !== hhId);
    db.rooms = db.rooms.map((r) =>
      r.assignedHouseholdId === hhId
        ? { ...r, assignedHouseholdId: null, assignedPax: 0, hasSenior: false }
        : r
    );
    return {
      households: structuredClone(db.households),
      rooms: structuredClone(db.rooms),
    };
  },

  async toggleHouseholdStay(hhId) {
    db.households = db.households.map((hh) =>
      hh.id === hhId
        ? {
            ...hh,
            stayType: hh.stayType === "RESIDING" ? "VISITING" : "RESIDING",
          }
        : hh
    );
    return structuredClone(db.households);
  },

  async toggleHouseholdRsvp({ hhId, seId }) {
    db.households = db.households.map((hh) =>
      hh.id === hhId
        ? {
            ...hh,
            subEventRsvps: {
              ...hh.subEventRsvps,
              [seId]: !hh.subEventRsvps[seId],
            },
          }
        : hh
    );
    return structuredClone(db.households);
  },

  async scanHouseholdDocument({ hhId, docType }) {
    const isTicket = docType === "TICKET";
    db.households = db.households.map((item) => {
      if (item.id !== hhId) return item;
      if (isTicket) {
        return {
          ...item,
          returnTicket: {
            pnr: "8921044512",
            carrier: "IndiGo 6E 7444 / 12468 EXP",
            route: `BKN → ${item.originCity.split(" ")[0].toUpperCase()}`,
            departure: "29 Jan, 10:15 AM",
            status: "CNF",
          },
        };
      }
      return {
        ...item,
        idStatus: "VERIFIED",
        members: item.members.map((m) => ({
          ...m,
          idMasked: m.idMasked || "[Aadhaar Redacted]",
        })),
      };
    });
    return structuredClone(db.households);
  },

  async addHouseholdGuests({ hhId, guests }) {
    const incoming: GuestMember[] = guests.map((guest, idx) => {
      const parsedAge =
        typeof guest.age === "number" && !Number.isNaN(guest.age)
          ? guest.age
          : 30;
      return {
        id: `gm-${Date.now()}-${idx}-${Math.floor(Math.random() * 1000)}`,
        name: guest.name.trim(),
        phone: guest.phone?.trim() || "",
        age: parsedAge,
        gender: guest.gender || "Other",
        bracket: parsedAge < 12 ? "Child" : "Adult",
        diet: guest.diet || "Regular Veg",
        idMasked: guest.idVerified ? "[Aadhaar Redacted]" : null,
      };
    });

    db.households = db.households.map((hh) => {
      if (hh.id !== hhId) return hh;
      const nextMembers = [...hh.members, ...incoming];
      return {
        ...hh,
        members: nextMembers,
        paxCount: nextMembers.length,
        idStatus: deriveHouseholdIdStatus(nextMembers),
      };
    });
    return structuredClone(db.households);
  },

  async updateHouseholdGuest({ hhId, memberIndex, updates }) {
    db.households = db.households.map((hh) => {
      if (hh.id !== hhId) return hh;
      const nextMembers = hh.members.map((m, idx) => {
        if (idx !== memberIndex) return m;
        const nextAge =
          typeof updates.age === "number" && !Number.isNaN(updates.age)
            ? updates.age
            : m.age;
        return {
          ...m,
          name: updates.name.trim(),
          phone: updates.phone?.trim() || "",
          age: nextAge,
          gender: updates.gender || m.gender,
          bracket: nextAge < 12 ? "Child" : "Adult",
          diet: updates.diet || m.diet,
          idMasked: updates.idVerified
            ? m.idMasked || "[Aadhaar Redacted]"
            : null,
        };
      });
      return {
        ...hh,
        members: nextMembers,
        paxCount: nextMembers.length,
        idStatus: deriveHouseholdIdStatus(nextMembers),
      };
    });
    return structuredClone(db.households);
  },

  async deleteHouseholdGuest({ hhId, memberIndex }) {
    db.households = db.households.map((hh) => {
      if (hh.id !== hhId) return hh;
      const nextMembers = hh.members.filter((_, idx) => idx !== memberIndex);
      return {
        ...hh,
        members: nextMembers,
        paxCount: nextMembers.length,
        idStatus: deriveHouseholdIdStatus(nextMembers),
      };
    });
    return structuredClone(db.households);
  },

  async fetchPickupTrips() {
    return structuredClone(db.pickupTrips);
  },

  async dispatchPickupTrip({ tripId, driverName, driverPhone, plateNo }) {
    db.pickupTrips = db.pickupTrips.map((t) =>
      t.id === tripId
        ? { ...t, driverName, driverPhone, plateNo, dispatched: true }
        : t
    );
    return structuredClone(db.pickupTrips);
  },

  async addPickupTrip(trip) {
    const paxCount = db.households
      .filter((h) => trip.householdIds.includes(h.id))
      .reduce((sum, h) => sum + (h.paxCount || 0), 0);
    const linkedVehicle = trip.vehicleId
      ? db.vehicles.find((v) => v.id === trip.vehicleId)
      : null;
    const tripDate = trip.tripDate.trim();
    const tripTime = trip.tripTime.trim();
    const driverName = linkedVehicle?.driverName || "";
    const driverPhone = linkedVehicle?.driverPhone || "";
    const plateNo = linkedVehicle?.plateNo || "";

    const created: PickupTrip = {
      id: `trp-${Date.now()}`,
      batchCode: trip.batchCode.trim().toUpperCase(),
      direction: trip.direction || "ARRIVAL PICKUP",
      hub: trip.hub.trim(),
      tripDate,
      tripTime,
      window: `${tripDate} • ${tripTime}`,
      liveStatus: "SCHEDULED",
      liveColor: "emerald",
      paxCount,
      vehicleId: linkedVehicle?.id || trip.vehicleId || "",
      vehicle: linkedVehicle?.name || trip.vehicle.trim(),
      householdIds: trip.householdIds,
      createdBy: trip.createdBy.trim(),
      driverName,
      driverPhone,
      plateNo,
      dispatched: Boolean(driverName && plateNo),
    };
    db.pickupTrips = [...db.pickupTrips, created];
    return structuredClone(db.pickupTrips);
  },

  async updatePickupTrip({ tripId, updates }) {
    const paxCount = db.households
      .filter((h) => updates.householdIds.includes(h.id))
      .reduce((sum, h) => sum + (h.paxCount || 0), 0);
    const linkedVehicle = updates.vehicleId
      ? db.vehicles.find((v) => v.id === updates.vehicleId)
      : null;
    const tripDate = updates.tripDate.trim();
    const tripTime = updates.tripTime.trim();

    db.pickupTrips = db.pickupTrips.map((t) => {
      if (t.id !== tripId) return t;
      const driverName = linkedVehicle?.driverName || t.driverName;
      const driverPhone = linkedVehicle?.driverPhone || t.driverPhone;
      const plateNo = linkedVehicle?.plateNo || t.plateNo;
      return {
        ...t,
        batchCode: updates.batchCode.trim().toUpperCase(),
        direction: updates.direction || t.direction,
        hub: updates.hub.trim(),
        tripDate,
        tripTime,
        window: `${tripDate} • ${tripTime}`,
        vehicleId: linkedVehicle?.id || updates.vehicleId || t.vehicleId || "",
        vehicle: linkedVehicle?.name || updates.vehicle.trim(),
        householdIds: updates.householdIds,
        createdBy: updates.createdBy.trim(),
        driverName,
        driverPhone,
        plateNo,
        dispatched: Boolean(driverName && plateNo),
        paxCount,
      };
    });
    return structuredClone(db.pickupTrips);
  },

  async deletePickupTrip(tripId) {
    db.pickupTrips = db.pickupTrips.filter((t) => t.id !== tripId);
    return structuredClone(db.pickupTrips);
  },

  async fetchRooms() {
    return structuredClone(db.rooms);
  },

  async assignRoomToHousehold({ roomId, household }) {
    db.rooms = db.rooms.map((r) =>
      r.id === roomId
        ? {
            ...r,
            assignedHouseholdId: household.id,
            assignedPax: Math.min(r.capacity, household.paxCount),
            hasSenior: household.members.some((m) => m.age >= 65),
          }
        : r
    );
    return structuredClone(db.rooms);
  },

  async fetchVendors() {
    return structuredClone(db.vendors);
  },

  async toggleVendorTask(vendorId) {
    db.vendors = db.vendors.map((v) =>
      v.id === vendorId ? { ...v, done: !v.done } : v
    );
    return structuredClone(db.vendors);
  },

  async addVendor({ category, services, name, contact, phone, city, quote }) {
    const created: VendorItem = {
      id: `v-${Date.now()}`,
      category,
      services: services?.length ? services : [category],
      name,
      contact: contact || "Lead Coordinator",
      phone: phone || "+91 98290 70111",
      city: city || "Bikaner",
      scope: "Custom event deliverable scope",
      quote,
      paid: Math.round(quote * 0.5),
      task: "Baraat Entry & Custom Setup",
      due: "27 Jan, 06:00 PM",
      done: false,
    };
    db.vendors = [created, ...db.vendors];
    return { created, vendors: structuredClone(db.vendors) };
  },

  async updateVendor({
    vendorId,
    name,
    contact,
    phone,
    city,
    quote,
    services,
  }) {
    db.vendors = db.vendors.map((v) =>
      v.id === vendorId
        ? {
            ...v,
            name,
            contact,
            phone,
            city,
            quote,
            category: services[0],
            services,
          }
        : v
    );
    return structuredClone(db.vendors);
  },

  async fetchVehicles() {
    return structuredClone(db.vehicles);
  },

  async addVehicle(vehicle) {
    const created: VehicleItem = {
      id: `veh-${Date.now()}`,
      ...vehicle,
      plateNo: vehicle.plateNo.trim().toUpperCase(),
      color: vehicle.color?.trim() || "White",
      luggageCapacity: vehicle.luggageCapacity?.trim() || "4 Bags",
    };
    db.vehicles = [created, ...db.vehicles];
    return structuredClone(db.vehicles);
  },

  async updateVehicle({ vehicleId, updates }) {
    db.vehicles = db.vehicles.map((v) =>
      v.id === vehicleId
        ? {
            ...v,
            ...updates,
            plateNo: updates.plateNo
              ? updates.plateNo.trim().toUpperCase()
              : v.plateNo,
          }
        : v
    );
    return structuredClone(db.vehicles);
  },

  async deleteVehicle(vehicleId) {
    db.vehicles = db.vehicles.filter((v) => v.id !== vehicleId);
    return structuredClone(db.vehicles);
  },
};
