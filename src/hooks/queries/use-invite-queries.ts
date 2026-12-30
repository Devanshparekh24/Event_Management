import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-client';
import {
  type CreateGuestGroupInput,
  type GuestMemberCreateInput,
  invitesApi,
} from '@/services/invites-api';
import type { GuestSource } from '@/types/models';

export function useInviteGroupTypesQuery(enabled = true) {
  return useQuery({
    queryKey: [...queryKeys.inviteGroupTypes, 'INVITE_GROUP'],
    queryFn: () => invitesApi.fetchGroupTypes('INVITE_GROUP'),
    enabled,
    retry: false,
  });
}

export function useGuestGroupsQuery(
  params: {
    subEventId?: string | number | null;
    eventId?: string | number | null;
    groupTypeId?: string | number | null;
    includeArchived?: boolean;
  },
  enabled = true,
) {
  return useQuery({
    queryKey: [
      ...queryKeys.guestGroups,
      params.subEventId ?? 'all-sub',
      params.eventId ?? 'all-event',
      params.groupTypeId ?? 'all-type',
      params.includeArchived ? 'archived' : 'active',
    ],
    queryFn: () => invitesApi.fetchGuestGroups(params),
    enabled: enabled && Boolean(params.subEventId || params.eventId),
    retry: false,
  });
}

export function useCreateGuestGroupMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateGuestGroupInput) =>
      invitesApi.createGuestGroup(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.guestGroups });
    },
  });
}

export function useArchiveGuestGroupMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (groupId: string | number) =>
      invitesApi.archiveGuestGroup(groupId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.guestGroups });
    },
  });
}

export function useAddGroupMembersMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      groupId,
      source,
      members,
    }: {
      groupId: string | number;
      source?: GuestSource;
      members: GuestMemberCreateInput[];
    }) => invitesApi.addMembersToGroup(groupId, { source, members }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.guestGroups });
    },
  });
}

export function useArchiveGuestMemberMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (detailId: string | number) =>
      invitesApi.archiveGuestMember(detailId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.guestGroups });
    },
  });
}

export function useSendGroupInviteMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      groupId,
      sendUserId,
      message,
    }: {
      groupId: string | number;
      sendUserId: string | number;
      message?: string;
    }) => invitesApi.sendGroupInvite(groupId, { sendUserId, message }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.guestGroups });
    },
  });
}
