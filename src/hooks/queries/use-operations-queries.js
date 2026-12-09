import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { INITIAL_PICKUP_TRIPS, INITIAL_ROOMS } from '@/data/mock-operations';
import { queryKeys } from '@/lib/query-client';
import { utsavApi } from '@/services/utsav-api';

export function usePickupTripsQuery() {
  return useQuery({
    queryKey: queryKeys.pickupTrips,
    queryFn: utsavApi.fetchPickupTrips,
    initialData: INITIAL_PICKUP_TRIPS,
  });
}

export function useRoomsQuery() {
  return useQuery({
    queryKey: queryKeys.rooms,
    queryFn: utsavApi.fetchRooms,
    initialData: INITIAL_ROOMS,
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

export function useAssignRoomMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.assignRoomToHousehold,
    onSuccess: (rooms) => {
      qc.setQueryData(queryKeys.rooms, rooms);
    },
  });
}
