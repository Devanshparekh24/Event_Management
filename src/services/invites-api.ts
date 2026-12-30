import { apiClient } from '@/services/api-client';
import { ENDPOINTS } from '@/services/endpoints';
import type {
  GuestGroupDetailItem,
  GuestGroupMasterItem,
  GuestInviteLogItem,
  GuestSource,
  InviteGroupTypeItem,
} from '@/types/models';

type RawRecord = Record<string, unknown>;

function toSource(value: unknown, fallback: GuestSource = 'MANUAL'): GuestSource {
  const upper = String(value ?? '').trim().toUpperCase();
  if (upper === 'CONTACT' || upper === 'EXCEL' || upper === 'MANUAL') {
    return upper;
  }
  return fallback;
}

function mapGroupType(raw: RawRecord): InviteGroupTypeItem {
  return {
    id: String(raw.ID ?? raw.id ?? ''),
    groupName: String(raw.GROUP_NAME ?? raw.groupName ?? ''),
    category: raw.CATEGORY ? String(raw.CATEGORY) : null,
    isActive: Boolean(raw.IS_ACTIVE ?? raw.isActive ?? true),
  };
}

function mapMember(raw: RawRecord): GuestGroupDetailItem {
  return {
    guestDetailId: String(raw.GUEST_DETAIL_ID ?? raw.guestDetailId ?? ''),
    guestGroupId: String(raw.GUEST_GROUP_ID ?? raw.guestGroupId ?? ''),
    guestName: raw.GUEST_NAME ? String(raw.GUEST_NAME) : null,
    city: raw.CITY ? String(raw.CITY) : null,
    mobileNo: String(raw.MOBILE_NO ?? raw.mobileNo ?? ''),
    source: toSource(raw.SOURCE ?? raw.source, 'MANUAL'),
    rsvpStatus: String(raw.RSVP_STATUS ?? raw.rsvpStatus ?? 'PENDING'),
    expectedCount: Number(raw.EXPECTED_COUNT ?? raw.expectedCount ?? 1) || 1,
    confirmedCount:
      raw.CONFIRMED_COUNT !== null && raw.CONFIRMED_COUNT !== undefined
        ? Number(raw.CONFIRMED_COUNT)
        : null,
    isCheckedIn: Boolean(raw.IS_CHECKED_IN ?? raw.isCheckedIn ?? false),
    isActive: Boolean(raw.IS_ACTIVE ?? raw.isActive ?? true),
  };
}

function mapInviteLog(raw: RawRecord): GuestInviteLogItem {
  return {
    inviteId: String(raw.INVITE_ID ?? raw.inviteId ?? ''),
    guestGroupId: String(raw.GUEST_GROUP_ID ?? raw.guestGroupId ?? ''),
    message: raw.MESSAGE ? String(raw.MESSAGE) : null,
    sendStatus: String(raw.SEND_STATUS ?? raw.sendStatus ?? 'SENT'),
    waMessageId: raw.WA_MESSAGE_ID ? String(raw.WA_MESSAGE_ID) : null,
    sendUserId: String(raw.SEND_USERID ?? raw.sendUserId ?? ''),
    sentAt: raw.SENT_AT ? String(raw.SENT_AT) : null,
    isActive: Boolean(raw.IS_ACTIVE ?? raw.isActive ?? true),
  };
}

function mapGuestGroup(raw: RawRecord): GuestGroupMasterItem {
  const groupType = raw.GROUP_MASTER as RawRecord | null | undefined;
  const subEvent = raw.EVE_SUB_EVENT_DETAIL as RawRecord | null | undefined;
  const rawMembers = Array.isArray(raw.EVE_GUEST_GROUP_DETAIL)
    ? (raw.EVE_GUEST_GROUP_DETAIL as RawRecord[])
    : [];
  const rawInvites = Array.isArray(raw.EVE_GUEST_INVITE_MASTER)
    ? (raw.EVE_GUEST_INVITE_MASTER as RawRecord[])
    : [];

  return {
    guestGroupId: String(raw.GUEST_GROUP_ID ?? raw.guestGroupId ?? ''),
    subEventId: String(raw.SUB_EVENT_ID ?? raw.subEventId ?? ''),
    subEventName: subEvent?.SUB_EVENT_NAME
      ? String(subEvent.SUB_EVENT_NAME)
      : null,
    subEventVenue: subEvent?.VENUE_PLACE ? String(subEvent.VENUE_PLACE) : null,
    subEventDate: subEvent?.EVENT_DATE ? String(subEvent.EVENT_DATE) : null,
    userId: String(raw.USER_ID ?? raw.userId ?? ''),
    groupName: String(raw.GROUP_NAME ?? raw.groupName ?? ''),
    groupTypeId: raw.GROUP_TYPE_ID ? String(raw.GROUP_TYPE_ID) : null,
    groupTypeName: groupType?.GROUP_NAME ? String(groupType.GROUP_NAME) : null,
    noOfMember: Number(raw.NO_OF_MEMBER ?? raw.noOfMember ?? rawMembers.length) || 0,
    isActive: Boolean(raw.IS_ACTIVE ?? raw.isActive ?? true),
    members: rawMembers.map(mapMember),
    invites: rawInvites.map(mapInviteLog),
  };
}

export interface GuestMemberCreateInput {
  name: string;
  mobileNo: string;
  city?: string | null;
  expectedCount?: number;
  source?: GuestSource;
}

export interface CreateGuestGroupInput {
  subEventId: string | number;
  userId: string | number;
  groupName: string;
  groupTypeId?: string | number | null;
  source?: GuestSource;
  members: GuestMemberCreateInput[];
}

export const invitesApi = {
  async fetchGroupTypes(category = 'INVITE_GROUP'): Promise<InviteGroupTypeItem[]> {
    const rows = await apiClient.get<RawRecord[]>(ENDPOINTS.invites.groupTypes, {
      params: { category },
    });
    return Array.isArray(rows) ? rows.map(mapGroupType) : [];
  },

  async fetchGuestGroups(params: {
    subEventId?: string | number | null;
    eventId?: string | number | null;
    userId?: string | number | null;
    groupTypeId?: string | number | null;
    includeArchived?: boolean;
  }): Promise<GuestGroupMasterItem[]> {
    const rows = await apiClient.get<RawRecord[]>(ENDPOINTS.invites.groups, {
      params: {
        subEventId: params.subEventId ?? undefined,
        eventId: params.eventId ?? undefined,
        userId: params.userId ?? undefined,
        groupTypeId: params.groupTypeId ?? undefined,
        includeArchived: params.includeArchived ? 'true' : undefined,
      },
    });
    return Array.isArray(rows) ? rows.map(mapGuestGroup) : [];
  },

  async createGuestGroup(
    input: CreateGuestGroupInput,
  ): Promise<GuestGroupMasterItem> {
    const row = await apiClient.post<RawRecord>(ENDPOINTS.invites.groups, {
      SUB_EVENT_ID: String(input.subEventId),
      USER_ID: String(input.userId),
      GROUP_NAME: input.groupName,
      GROUP_TYPE_ID:
        input.groupTypeId !== undefined && input.groupTypeId !== null
          ? String(input.groupTypeId)
          : null,
      SOURCE: input.source ?? 'MANUAL',
      members: input.members.map((m) => ({
        GUEST_NAME: m.name,
        MOBILE_NO: m.mobileNo,
        CITY: m.city ?? null,
        EXPECTED_COUNT: m.expectedCount ?? 1,
        SOURCE: m.source ?? input.source ?? 'MANUAL',
      })),
    });
    return mapGuestGroup(row);
  },

  async archiveGuestGroup(groupId: string | number): Promise<void> {
    await apiClient.delete(ENDPOINTS.invites.groupById(groupId));
  },

  async addMembersToGroup(
    groupId: string | number,
    input: { source?: GuestSource; members: GuestMemberCreateInput[] },
  ): Promise<{ inserted: number; skipped: number; group: GuestGroupMasterItem }> {
    const res = await apiClient.post<{
      inserted: number;
      skipped: number;
      group: RawRecord;
    }>(ENDPOINTS.invites.groupMembers(groupId), {
      SOURCE: input.source ?? 'MANUAL',
      members: input.members.map((m) => ({
        GUEST_NAME: m.name,
        MOBILE_NO: m.mobileNo,
        CITY: m.city ?? null,
        EXPECTED_COUNT: m.expectedCount ?? 1,
        SOURCE: m.source ?? input.source ?? 'MANUAL',
      })),
    });
    return {
      inserted: res?.inserted ?? 0,
      skipped: res?.skipped ?? 0,
      group: mapGuestGroup(res.group),
    };
  },

  async archiveGuestMember(detailId: string | number): Promise<void> {
    await apiClient.delete(ENDPOINTS.invites.memberById(detailId));
  },

  async sendGroupInvite(
    groupId: string | number,
    input: { sendUserId: string | number; message?: string },
  ): Promise<GuestInviteLogItem> {
    const row = await apiClient.post<RawRecord>(
      ENDPOINTS.invites.sendInvite(groupId),
      {
        SEND_USERID: String(input.sendUserId),
        MESSAGE: input.message ?? null,
        SEND_STATUS: 'SENT',
      },
    );
    return mapInviteLog(row);
  },
};
