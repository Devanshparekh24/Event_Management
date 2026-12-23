import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-client';
import { utsavApi } from '@/services/utsav-api';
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
  return useQuery({
    queryKey: queryKeys.households,
    queryFn: utsavApi.fetchHouseholds,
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

  return useMutation({
    mutationFn: utsavApi.addHousehold,
    onSuccess: (households) => {
      qc.setQueryData(queryKeys.households, households);
    },
  });
}

export function useUpdateHouseholdMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.updateHousehold,
    onSuccess: (households) => {
      qc.setQueryData(queryKeys.households, households);
    },
  });
}

export function useDeleteHouseholdMutation() {
  const qc = useQueryClient();
  const selectedHouseholdId = useAppStore((s) => s.selectedHouseholdId);
  const setSelectedHouseholdId = useAppStore((s) => s.setSelectedHouseholdId);

  return useMutation({
    mutationFn: utsavApi.deleteHousehold,
    onSuccess: ({ households, rooms }, deletedId) => {
      qc.setQueryData(queryKeys.households, households);
      qc.setQueryData(queryKeys.rooms, rooms);
      if (selectedHouseholdId === deletedId) {
        setSelectedHouseholdId(households[0]?.id || '');
      }
    },
  });
}

export function useToggleStayMutation() {
  const qc = useQueryClient();
  const showToast = useAppStore((s) => s.showToast);

  return useMutation({
    mutationFn: utsavApi.toggleHouseholdStay,
    onSuccess: (households, hhId) => {
      qc.setQueryData(queryKeys.households, households);
      const updated = households.find((h) => h.id === hhId);
      if (updated) {
        showToast(
          `Stay mode updated to ${updated.stayType} (Caterer counts synced)`,
        );
      }
    },
  });
}

export function useToggleRsvpMutation() {
  const qc = useQueryClient();
  const showToast = useAppStore((s) => s.showToast);

  return useMutation({
    mutationFn: utsavApi.toggleHouseholdRsvp,
    onSuccess: (households) => {
      qc.setQueryData(queryKeys.households, households);
      showToast('RSVP updated — synced with Host & Caterer!');
    },
  });
}

export function useScanDocumentMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.scanHouseholdDocument,
    onSuccess: (households) => {
      qc.setQueryData(queryKeys.households, households);
    },
  });
}

export function useAddHouseholdGuestsMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.addHouseholdGuests,
    onSuccess: (households) => {
      qc.setQueryData(queryKeys.households, households);
    },
  });
}

export function useUpdateHouseholdGuestMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.updateHouseholdGuest,
    onSuccess: (households) => {
      qc.setQueryData(queryKeys.households, households);
    },
  });
}

export function useDeleteHouseholdGuestMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.deleteHouseholdGuest,
    onSuccess: (households) => {
      qc.setQueryData(queryKeys.households, households);
    },
  });
}
