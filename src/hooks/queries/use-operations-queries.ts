import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-client';
import { utsavApi } from '@/services/utsav-api';

export function usePickupTripsQuery() {
  return useQuery({
    queryKey: queryKeys.pickupTrips,
    queryFn: utsavApi.fetchPickupTrips,
  });
}

export function useRoomsQuery() {
  return useQuery({
    queryKey: queryKeys.rooms,
    queryFn: utsavApi.fetchRooms,
  });
}

export function useDispatchTripMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.dispatchPickupTrip,
    onSuccess: (pickupTrips) => {
      qc.setQueryData(queryKeys.pickupTrips, pickupTrips);
    },
  });
}

export function useAddPickupTripMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.addPickupTrip,
    onSuccess: (pickupTrips) => {
      qc.setQueryData(queryKeys.pickupTrips, pickupTrips);
    },
  });
}

export function useUpdatePickupTripMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.updatePickupTrip,
    onSuccess: (pickupTrips) => {
      qc.setQueryData(queryKeys.pickupTrips, pickupTrips);
    },
  });
}

export function useDeletePickupTripMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.deletePickupTrip,
    onSuccess: (pickupTrips) => {
      qc.setQueryData(queryKeys.pickupTrips, pickupTrips);
    },
  });
}

export function useAssignRoomMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.assignRoomToHousehold,
    onSuccess: (rooms) => {
      qc.setQueryData(queryKeys.rooms, rooms);
    },
  });
}

export function useVehiclesQuery() {
  return useQuery({
    queryKey: queryKeys.vehicles,
    queryFn: utsavApi.fetchVehicles,
  });
}

export function useAddVehicleMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.addVehicle,
    onSuccess: (vehicles) => {
      qc.setQueryData(queryKeys.vehicles, vehicles);
    },
  });
}

export function useUpdateVehicleMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.updateVehicle,
    onSuccess: (vehicles) => {
      qc.setQueryData(queryKeys.vehicles, vehicles);
    },
  });
}

export function useDeleteVehicleMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.deleteVehicle,
    onSuccess: (vehicles) => {
      qc.setQueryData(queryKeys.vehicles, vehicles);
    },
  });
}
