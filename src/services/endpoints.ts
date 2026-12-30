export const ENDPOINTS = {
  roles: {
    list: '/roles',
    byId: (roleId: number | string) =>
      `/roles/${encodeURIComponent(String(roleId))}`,
  },
  eventTypes: {
    list: '/events/types',
    byId: (eventTypeId: number | string) =>
      `/events/types/${encodeURIComponent(String(eventTypeId))}`,
  },
  users: {
    create: '/users',
    byId: (userId: number | string) =>
      `/users/${encodeURIComponent(String(userId))}`,
  },
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    sendOtp: '/auth/otp/send',
    verifyOtp: '/auth/otp/verify',
  },
  events: {
    list: '/events',
    byId: (eventKey: string) => `/events/${encodeURIComponent(eventKey)}`,
    byUser: (userId: number | string) =>
      `/events/user/${encodeURIComponent(String(userId))}`,
  },
  subEvents: {
    list: '/events/sub-events',
    byId: (subEventId: string | number) =>
      `/events/sub-events/${encodeURIComponent(String(subEventId))}`,
  },
  userEventRoleMappings: {
    list: '/user-event-role-mappings',
    byId: (userRoleId: string | number) =>
      `/user-event-role-mappings/${encodeURIComponent(String(userRoleId))}`,
  },
  userEventMapping: {
    list: '/user_event_mapping',
    byId: (id: string | number) =>
      `/user_event_mapping/${encodeURIComponent(String(id))}`,
  },
  userEventScreenMappings: {
    list: '/mappings/screens',
    byId: (id: string | number) =>
      `/mappings/screens/${encodeURIComponent(String(id))}`,
  },
  screens: {
    list: '/screens',
    byId: (screenId: string | number) =>
      `/screens/${encodeURIComponent(String(screenId))}`,
  },
  roleScreenAccess: {
    list: '/role-screen-access',
    byId: (id: string | number) =>
      `/role-screen-access/${encodeURIComponent(String(id))}`,
  },
  errorLogs: {
    create: '/user_error_log',
  },
  invites: {
    groupTypes: '/invites/group-types',
    groups: '/invites/groups',
    groupById: (id: string | number) =>
      `/invites/groups/${encodeURIComponent(String(id))}`,
    groupMembers: (groupId: string | number) =>
      `/invites/groups/${encodeURIComponent(String(groupId))}/members`,
    sendInvite: (groupId: string | number) =>
      `/invites/groups/${encodeURIComponent(String(groupId))}/send`,
    memberById: (detailId: string | number) =>
      `/invites/members/${encodeURIComponent(String(detailId))}`,
  },
} as const;
