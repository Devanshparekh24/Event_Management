import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-client';
import type {
  HouseholdDraftPayload,
  HouseholdMemberDraft,
} from '@/services/api-types';
import { useAppStore } from '@/store/use-app-store';
import type { Household } from '@/types/models';

const EMPTY_HOUSEHOLDS: Household[] = [];
const EMPTY_HOUSEHOLD: Household = {
  id: '',
  groupName: '',
  captain: '',
  phone: '',
  originCity: '',
  paxCount: 0,
  stayType: 'RESIDING',
  guestType: 'FAMILY_GROUP',
  invitationType: 'Family',
  invitationNote: '',
  rsvpConfirmed: false,
  subEventRsvps: {},
  outboundTicket: null,
  returnTicket: null,
  idStatus: 'PENDING',
  roomIds: [],
  pickupTripId: null,
  members: [],
};

export function useHouseholdsQuery() {
  const selectedEventId = useAppStore((s) => s.selectedEventId);
  return useQuery({
    queryKey: [...queryKeys.households, selectedEventId ?? 'global'],
    queryFn: async () => EMPTY_HOUSEHOLDS,
  });
}

export function useActiveHousehold() {
  const { data: households = EMPTY_HOUSEHOLDS } = useHouseholdsQuery();
  const selectedHouseholdId = useAppStore((s) => s.selectedHouseholdId);
  const activeHousehold =
    households.find((h) => h.id === selectedHouseholdId) ||
    households[0] ||
    EMPTY_HOUSEHOLD;

  return { households, activeHousehold };
}

export function useAddHouseholdMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);

  return useMutation({
    mutationFn: async (payload: HouseholdDraftPayload) => {
      const key = [...queryKeys.households, selectedEventId ?? 'global'];
      const current = qc.getQueryData<Household[]>(key) ?? EMPTY_HOUSEHOLDS;
      const members = (payload.members || []).map((m, idx) => ({
        id: `m-${Date.now()}-${idx}`,
        name: m.name,
        phone: m.phone,
        age: Number(m.age) || 25,
        gender: m.gender ?? 'Other',
        bracket: 'Adult',
        diet: m.diet ?? 'Regular Veg',
        idMasked: null,
      }));
      const created: Household = {
        id: `hh-${Date.now()}`,
        groupName: payload.groupName || payload.guestName || 'Guest Group',
        captain: payload.captain || payload.guestName || 'Guest',
        phone: payload.phone || '',
        originCity: '',
        paxCount: payload.paxCount || Math.max(members.length, 1),
        stayType: 'RESIDING',
        guestType: payload.guestType ?? 'FAMILY_GROUP',
        invitationType: payload.invitationType ?? 'Family',
        invitationNote: payload.invitationNote || '',
        rsvpConfirmed: false,
        subEventRsvps: {},
        outboundTicket: null,
        returnTicket: null,
        idStatus: 'PENDING',
        roomIds: [],
        pickupTripId: null,
        members,
      };
      return [...current, created];
    },
    onSuccess: (households) => {
      qc.setQueryData(
        [...queryKeys.households, selectedEventId ?? 'global'],
        households,
      );
    },
  });
}

export function useUpdateHouseholdMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);

  return useMutation({
    mutationFn: async ({
      hhId,
      updates,
    }: {
      hhId: string;
      updates: HouseholdDraftPayload;
    }) => {
      const key = [...queryKeys.households, selectedEventId ?? 'global'];
      const current = qc.getQueryData<Household[]>(key) ?? EMPTY_HOUSEHOLDS;
      return current.map((hh) =>
        hh.id === hhId
          ? {
              ...hh,
              groupName: updates.groupName ?? hh.groupName,
              captain: updates.captain ?? hh.captain,
              phone: updates.phone ?? hh.phone,
              paxCount: updates.paxCount ?? hh.paxCount,
              invitationType: updates.invitationType ?? hh.invitationType,
              invitationNote: updates.invitationNote ?? hh.invitationNote,
            }
          : hh,
      );
    },
    onSuccess: (households) => {
      qc.setQueryData(
        [...queryKeys.households, selectedEventId ?? 'global'],
        households,
      );
    },
  });
}

export function useDeleteHouseholdMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);
  const selectedHouseholdId = useAppStore((s) => s.selectedHouseholdId);
  const setSelectedHouseholdId = useAppStore((s) => s.setSelectedHouseholdId);

  return useMutation({
    mutationFn: async (hhId: string) => {
      const key = [...queryKeys.households, selectedEventId ?? 'global'];
      const current = qc.getQueryData<Household[]>(key) ?? EMPTY_HOUSEHOLDS;
      return {
        households: current.filter((hh) => hh.id !== hhId),
        rooms: [],
      };
    },
    onSuccess: ({ households }, deletedId) => {
      qc.setQueryData(
        [...queryKeys.households, selectedEventId ?? 'global'],
        households,
      );
      if (selectedHouseholdId === deletedId) {
        setSelectedHouseholdId(households[0]?.id || '');
      }
    },
  });
}

export function useToggleStayMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);
  const showToast = useAppStore((s) => s.showToast);

  return useMutation({
    mutationFn: async (hhId: string) => {
      const key = [...queryKeys.households, selectedEventId ?? 'global'];
      const current = qc.getQueryData<Household[]>(key) ?? EMPTY_HOUSEHOLDS;
      return current.map((hh) =>
        hh.id === hhId
          ? {
              ...hh,
              stayType:
                hh.stayType === 'RESIDING'
                  ? ('VISITING' as const)
                  : ('RESIDING' as const),
            }
          : hh,
      );
    },
    onSuccess: (households, hhId) => {
      qc.setQueryData(
        [...queryKeys.households, selectedEventId ?? 'global'],
        households,
      );
      const updated = households.find((h) => h.id === hhId);
      if (updated) {
        showToast(`Stay mode updated to ${updated.stayType}`);
      }
    },
  });
}

export function useToggleRsvpMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);
  const showToast = useAppStore((s) => s.showToast);

  return useMutation({
    mutationFn: async ({ hhId, seId }: { hhId: string; seId: string }) => {
      const key = [...queryKeys.households, selectedEventId ?? 'global'];
      const current = qc.getQueryData<Household[]>(key) ?? EMPTY_HOUSEHOLDS;
      return current.map((hh) =>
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
    },
    onSuccess: (households) => {
      qc.setQueryData(
        [...queryKeys.households, selectedEventId ?? 'global'],
        households,
      );
      showToast('RSVP updated locally');
    },
  });
}

export function useScanDocumentMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);

  return useMutation({
    mutationFn: async (_payload: {
      hhId: string;
      docType: 'TICKET' | 'ID_CARD' | string;
    }) => {
      const key = [...queryKeys.households, selectedEventId ?? 'global'];
      return qc.getQueryData<Household[]>(key) ?? EMPTY_HOUSEHOLDS;
    },
  });
}

export function useAddHouseholdGuestsMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);

  return useMutation({
    mutationFn: async ({
      hhId,
      guests,
    }: {
      hhId: string;
      guests: HouseholdMemberDraft[];
    }) => {
      const key = [...queryKeys.households, selectedEventId ?? 'global'];
      const current = qc.getQueryData<Household[]>(key) ?? EMPTY_HOUSEHOLDS;
      return current.map((hh) =>
        hh.id === hhId
          ? {
              ...hh,
              members: [
                ...hh.members,
                ...guests.map((g, idx) => ({
                  id: `m-${Date.now()}-${idx}`,
                  name: g.name,
                  phone: g.phone,
                  age: Number(g.age) || 25,
                  gender: g.gender ?? 'Other',
                  bracket: 'Adult',
                  diet: g.diet ?? 'Regular Veg',
                  idMasked: null,
                })),
              ],
            }
          : hh,
      );
    },
    onSuccess: (households) => {
      qc.setQueryData(
        [...queryKeys.households, selectedEventId ?? 'global'],
        households,
      );
    },
  });
}

export function useUpdateHouseholdGuestMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);

  return useMutation({
    mutationFn: async ({
      hhId,
      memberIndex,
      updates,
    }: {
      hhId: string;
      memberIndex: number;
      updates: HouseholdMemberDraft;
    }) => {
      const key = [...queryKeys.households, selectedEventId ?? 'global'];
      const current = qc.getQueryData<Household[]>(key) ?? EMPTY_HOUSEHOLDS;
      return current.map((hh) =>
        hh.id === hhId
          ? {
              ...hh,
              members: hh.members.map((m, idx) =>
                idx === memberIndex
                  ? {
                      ...m,
                      name: updates.name ?? m.name,
                      phone: updates.phone ?? m.phone,
                      age:
                        updates.age !== undefined
                          ? Number(updates.age) || m.age
                          : m.age,
                      gender: updates.gender ?? m.gender,
                      diet: updates.diet ?? m.diet,
                    }
                  : m,
              ),
            }
          : hh,
      );
    },
    onSuccess: (households) => {
      qc.setQueryData(
        [...queryKeys.households, selectedEventId ?? 'global'],
        households,
      );
    },
  });
}

export function useDeleteHouseholdGuestMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);

  return useMutation({
    mutationFn: async ({
      hhId,
      memberIndex,
    }: {
      hhId: string;
      memberIndex: number;
    }) => {
      const key = [...queryKeys.households, selectedEventId ?? 'global'];
      const current = qc.getQueryData<Household[]>(key) ?? EMPTY_HOUSEHOLDS;
      return current.map((hh) =>
        hh.id === hhId
          ? {
              ...hh,
              members: hh.members.filter((_, idx) => idx !== memberIndex),
            }
          : hh,
      );
    },
    onSuccess: (households) => {
      qc.setQueryData(
        [...queryKeys.households, selectedEventId ?? 'global'],
        households,
      );
    },
  });
}
