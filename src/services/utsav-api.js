import { INITIAL_EVENT_TEMPLATES } from '@/data/event-templates';
import { INITIAL_HOUSEHOLDS } from '@/data/mock-households';
import { INITIAL_PICKUP_TRIPS, INITIAL_ROOMS } from '@/data/mock-operations';
import { INITIAL_VENDORS } from '@/data/mock-vendors';

// Simulated backend store; swap these functions with real HTTP API calls when ready.
let db = {
  eventTemplates: structuredClone(INITIAL_EVENT_TEMPLATES),
  households: structuredClone(INITIAL_HOUSEHOLDS),
  pickupTrips: structuredClone(INITIAL_PICKUP_TRIPS),
  rooms: structuredClone(INITIAL_ROOMS),
  vendors: structuredClone(INITIAL_VENDORS),
};

export const utsavApi = {
  async fetchEventTemplates() {
    return structuredClone(db.eventTemplates);
  },

  async updateEventTemplate({ typeKey, title, city, dates, venue }) {
    db.eventTemplates = {
      ...db.eventTemplates,
      [typeKey]: {
        ...db.eventTemplates[typeKey],
        title,
        city,
        dates,
        venue,
      },
    };
    return structuredClone(db.eventTemplates);
  },

  async addSubEvent({ typeKey, subEvent }) {
    const newId = `se-${Date.now()}`;
    const created = {
      id: newId,
      ...subEvent,
      invitedHouseholdIds: db.households.map((h) => h.id),
      serviceBudgets: [
        { category: 'Caterer', amount: 175000 },
        { category: 'Decorator', amount: 95000 },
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

  async fetchHouseholds() {
    return structuredClone(db.households);
  },

  async addHousehold({ groupName, captain, paxCount }) {
    const created = {
      id: `hh-${Date.now()}`,
      groupName,
      captain,
      phone: '+91 98290 55110',
      originCity: 'Jaipur (JP)',
      paxCount,
      stayType: 'RESIDING',
      rsvpConfirmed: true,
      subEventRsvps: { se1: true, se2: true, se3: true, se4: true, se5: true },
      outboundTicket: null,
      returnTicket: null,
      idStatus: 'PENDING',
      roomIds: [],
      pickupTripId: null,
      members: [
        {
          name: captain,
          age: 40,
          gender: 'M',
          bracket: 'Adult',
          diet: 'Regular Veg',
          idMasked: null,
        },
      ],
    };
    db.households = [...db.households, created];
    return structuredClone(db.households);
  },

  async toggleHouseholdStay(hhId) {
    db.households = db.households.map((hh) =>
      hh.id === hhId
        ? { ...hh, stayType: hh.stayType === 'RESIDING' ? 'VISITING' : 'RESIDING' }
        : hh,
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
        : hh,
    );
    return structuredClone(db.households);
  },

  async scanHouseholdDocument({ hhId, docType }) {
    const isTicket = docType === 'TICKET';
    db.households = db.households.map((item) => {
      if (item.id !== hhId) return item;
      if (isTicket) {
        return {
          ...item,
          returnTicket: {
            pnr: '8921044512',
            carrier: 'IndiGo 6E 7444 / 12468 EXP',
            route: `BKN → ${item.originCity.split(' ')[0].toUpperCase()}`,
            departure: '29 Jan, 10:15 AM',
            status: 'CNF',
          },
        };
      }
      return {
        ...item,
        idStatus: 'VERIFIED',
        members: item.members.map((m) => ({
          ...m,
          idMasked: m.idMasked || '[Aadhaar Redacted]',
        })),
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
        : t,
    );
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
        : r,
    );
    return structuredClone(db.rooms);
  },

  async fetchVendors() {
    return structuredClone(db.vendors);
  },

  async toggleVendorTask(vendorId) {
    db.vendors = db.vendors.map((v) =>
      v.id === vendorId ? { ...v, done: !v.done } : v,
    );
    return structuredClone(db.vendors);
  },

  async addVendor({ category, services, name, contact, phone, city, quote }) {
    const created = {
      id: `v-${Date.now()}`,
      category,
      services: services?.length ? services : [category],
      name,
      contact: contact || 'Lead Coordinator',
      phone: phone || '+91 98290 70111',
      city: city || 'Bikaner',
      scope: 'Custom event deliverable scope',
      quote,
      paid: Math.round(quote * 0.5),
      task: 'Baraat Entry & Custom Setup',
      due: '27 Jan, 06:00 PM',
      done: false,
    };
    db.vendors = [created, ...db.vendors];
    return { created, vendors: structuredClone(db.vendors) };
  },

  async updateVendor({ vendorId, name, contact, phone, city, quote, services }) {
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
        : v,
    );
    return structuredClone(db.vendors);
  },
};
