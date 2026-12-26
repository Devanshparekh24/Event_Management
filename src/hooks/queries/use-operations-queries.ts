import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-client';
import type { PickupTripDraft } from '@/services/api-types';
import { useAppStore } from '@/store/use-app-store';
import type {
  Household,
  PickupTrip,
  RoomItem,
  VehicleItem,
} from '@/types/models';

const EMPTY_TRIPS: PickupTrip[] = [];
const EMPTY_ROOMS: RoomItem[] = [];
const EMPTY_VEHICLES: VehicleItem[] = [];

export function usePickupTripsQuery() {
  const selectedEventId = useAppStore((s) => s.selectedEventId);
  return useQuery({
    queryKey: [...queryKeys.pickupTrips, selectedEventId ?? 'global'],
    queryFn: async () => EMPTY_TRIPS,
  });
}

export function useRoomsQuery() {
  const selectedEventId = useAppStore((s) => s.selectedEventId);
  return useQuery({
    queryKey: [...queryKeys.rooms, selectedEventId ?? 'global'],
    queryFn: async () => EMPTY_ROOMS,
  });
}

export function useDispatchTripMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);

  return useMutation({
    mutationFn: async ({
      tripId,
      driverName,
      driverPhone,
      plateNo,
    }: {
      tripId: string;
      driverName: string;
      driverPhone: string;
      plateNo: string;
    }) => {
      const key = [...queryKeys.pickupTrips, selectedEventId ?? 'global'];
      const current = qc.getQueryData<PickupTrip[]>(key) ?? EMPTY_TRIPS;
      return current.map((t) =>
        t.id === tripId
          ? {
              ...t,
              driverName,
              driverPhone,
              plateNo,
              dispatched: true,
              liveStatus: 'DISPATCHED',
            }
          : t,
      );
    },
    onSuccess: (pickupTrips) => {
      qc.setQueryData(
        [...queryKeys.pickupTrips, selectedEventId ?? 'global'],
        pickupTrips,
      );
    },
  });
}

export function useAddPickupTripMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);

  return useMutation({
    mutationFn: async (trip: PickupTripDraft) => {
      const key = [...queryKeys.pickupTrips, selectedEventId ?? 'global'];
      const current = qc.getQueryData<PickupTrip[]>(key) ?? EMPTY_TRIPS;
      const created: PickupTrip = {
        id: `trip-${Date.now()}`,
        batchCode: trip.batchCode,
        direction: trip.direction ?? 'ARRIVAL PICKUP',
        hub: trip.hub,
        tripDate: trip.tripDate,
        tripTime: trip.tripTime,
        window: `${trip.tripDate} ${trip.tripTime}`,
        liveStatus: 'PENDING',
        liveColor: 'amber',
        paxCount: trip.householdIds.length,
        vehicleId: trip.vehicleId ?? '',
        vehicle: trip.vehicle,
        householdIds: trip.householdIds,
        createdBy: trip.createdBy,
        driverName: '',
        driverPhone: '',
        plateNo: '',
        dispatched: false,
      };
      return [...current, created];
    },
    onSuccess: (pickupTrips) => {
      qc.setQueryData(
        [...queryKeys.pickupTrips, selectedEventId ?? 'global'],
        pickupTrips,
      );
    },
  });
}

export function useUpdatePickupTripMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);

  return useMutation({
    mutationFn: async ({
      tripId,
      updates,
    }: {
      tripId: string;
      updates: PickupTripDraft;
    }) => {
      const key = [...queryKeys.pickupTrips, selectedEventId ?? 'global'];
      const current = qc.getQueryData<PickupTrip[]>(key) ?? EMPTY_TRIPS;
      return current.map((t) => (t.id === tripId ? { ...t, ...updates } : t));
    },
    onSuccess: (pickupTrips) => {
      qc.setQueryData(
        [...queryKeys.pickupTrips, selectedEventId ?? 'global'],
        pickupTrips,
      );
    },
  });
}

export function useDeletePickupTripMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);

  return useMutation({
    mutationFn: async (tripId: string) => {
      const key = [...queryKeys.pickupTrips, selectedEventId ?? 'global'];
      const current = qc.getQueryData<PickupTrip[]>(key) ?? EMPTY_TRIPS;
      return current.filter((t) => t.id !== tripId);
    },
    onSuccess: (pickupTrips) => {
      qc.setQueryData(
        [...queryKeys.pickupTrips, selectedEventId ?? 'global'],
        pickupTrips,
      );
    },
  });
}

export function useAssignRoomMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);

  return useMutation({
    mutationFn: async ({
      roomId,
      household,
    }: {
      roomId: string;
      household: Household;
    }) => {
      const key = [...queryKeys.rooms, selectedEventId ?? 'global'];
      const current = qc.getQueryData<RoomItem[]>(key) ?? EMPTY_ROOMS;
      return current.map((r) =>
        r.id === roomId
          ? {
              ...r,
              assignedHouseholdId: household.id,
              assignedPax: household.paxCount,
            }
          : r,
      );
    },
    onSuccess: (rooms) => {
      qc.setQueryData(
        [...queryKeys.rooms, selectedEventId ?? 'global'],
        rooms,
      );
    },
  });
}

export function useVehiclesQuery() {
  const selectedEventId = useAppStore((s) => s.selectedEventId);
  return useQuery({
    queryKey: [...queryKeys.vehicles, selectedEventId ?? 'global'],
    queryFn: async () => EMPTY_VEHICLES,
  });
}

export function useAddVehicleMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);

  return useMutation({
    mutationFn: async (vehicle: Omit<VehicleItem, 'id'>) => {
      const key = [...queryKeys.vehicles, selectedEventId ?? 'global'];
      const current = qc.getQueryData<VehicleItem[]>(key) ?? EMPTY_VEHICLES;
      return [...current, { ...vehicle, id: `veh-${Date.now()}` }];
    },
    onSuccess: (vehicles) => {
      qc.setQueryData(
        [...queryKeys.vehicles, selectedEventId ?? 'global'],
        vehicles,
      );
    },
  });
}

export function useUpdateVehicleMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);

  return useMutation({
    mutationFn: async ({
      vehicleId,
      updates,
    }: {
      vehicleId: string;
      updates: Partial<VehicleItem>;
    }) => {
      const key = [...queryKeys.vehicles, selectedEventId ?? 'global'];
      const current = qc.getQueryData<VehicleItem[]>(key) ?? EMPTY_VEHICLES;
      return current.map((v) =>
        v.id === vehicleId ? { ...v, ...updates } : v,
      );
    },
    onSuccess: (vehicles) => {
      qc.setQueryData(
        [...queryKeys.vehicles, selectedEventId ?? 'global'],
        vehicles,
      );
    },
  });
}

export function useDeleteVehicleMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);

  return useMutation({
    mutationFn: async (vehicleId: string) => {
      const key = [...queryKeys.vehicles, selectedEventId ?? 'global'];
      const current = qc.getQueryData<VehicleItem[]>(key) ?? EMPTY_VEHICLES;
      return current.filter((v) => v.id !== vehicleId);
    },
    onSuccess: (vehicles) => {
      qc.setQueryData(
        [...queryKeys.vehicles, selectedEventId ?? 'global'],
        vehicles,
      );
    },
  });
}
