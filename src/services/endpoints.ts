export const ENDPOINTS = {
  roles: {
    list: '/roles',
    byId: (roleId: number | string) =>
      `/roles/${encodeURIComponent(String(roleId))}`,
  },
  eventTypes: {
    list: '/event-types',
    byId: (eventTypeId: number | string) =>
      `/event-types/${encodeURIComponent(String(eventTypeId))}`,
  },
  users: {
    create: '/users',
  },
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    sendOtp: '/auth/otp/send',
    verifyOtp: '/auth/otp/verify',
  },
  events: {
    list: '/events',
    batchCreate: '/events/batch',
    byId: (eventKey: string) => `/events/${encodeURIComponent(eventKey)}`,
    subEvents: (eventKey: string) =>
      `/events/${encodeURIComponent(eventKey)}/sub-events`,
    subEventById: (eventKey: string, subEventId: string) =>
      `/events/${encodeURIComponent(eventKey)}/sub-events/${encodeURIComponent(subEventId)}`,
  },
  subEvents: {
    list: '/sub-events',
    byId: (subEventId: string | number) =>
      `/sub-events/${encodeURIComponent(String(subEventId))}`,
  },
  userEventRoleMappings: {
    list: '/user-event-role-mappings',
    byId: (userRoleId: string | number) =>
      `/user-event-role-mappings/${encodeURIComponent(String(userRoleId))}`,
  },
  userRights: {
    list: '/user-rights',
    byId: (rightsId: string | number) =>
      `/user-rights/${encodeURIComponent(String(rightsId))}`,
  },
  invitations: {
    list: '/invitations',
  },
  households: {
    list: '/households',
    byId: (hhId: string) => `/households/${encodeURIComponent(hhId)}`,
    toggleStay: (hhId: string) =>
      `/households/${encodeURIComponent(hhId)}/stay-type`,
    toggleRsvp: (hhId: string, seId: string) =>
      `/households/${encodeURIComponent(hhId)}/rsvps/${encodeURIComponent(seId)}`,
    scanDocument: (hhId: string) =>
      `/households/${encodeURIComponent(hhId)}/documents/scan`,
    guests: (hhId: string) => `/households/${encodeURIComponent(hhId)}/guests`,
    guestByIndex: (hhId: string, memberIndex: number) =>
      `/households/${encodeURIComponent(hhId)}/guests/${memberIndex}`,
  },
  operations: {
    trips: '/operations/trips',
    tripById: (tripId: string) =>
      `/operations/trips/${encodeURIComponent(tripId)}`,
    dispatchTrip: (tripId: string) =>
      `/operations/trips/${encodeURIComponent(tripId)}/dispatch`,
    rooms: '/operations/rooms',
    assignRoom: (roomId: string) =>
      `/operations/rooms/${encodeURIComponent(roomId)}/assign`,
    vehicles: '/operations/vehicles',
    vehicleById: (vehicleId: string) =>
      `/operations/vehicles/${encodeURIComponent(vehicleId)}`,
  },
  vendors: {
    list: '/vendors',
    byId: (vendorId: string) => `/vendors/${encodeURIComponent(vendorId)}`,
    toggleTask: (vendorId: string) =>
      `/vendors/${encodeURIComponent(vendorId)}/toggle-task`,
  },
  errorLogs: {
    create: '/user_error_log',
  },
} as const;
