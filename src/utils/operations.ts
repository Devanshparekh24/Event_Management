import type { Household, PickupTrip, VehicleItem } from '@/types/models';

export function getVehicleTrips(
  pickupTrips: PickupTrip[],
  vehicle: Pick<VehicleItem, 'id' | 'plateNo' | 'name'>,
): PickupTrip[] {
  const plateUpper = vehicle.plateNo.toUpperCase();
  return pickupTrips.filter(
    (t) =>
      t.vehicleId === vehicle.id ||
      (Boolean(t.plateNo) && t.plateNo.toUpperCase() === plateUpper) ||
      t.vehicle === vehicle.name,
  );
}

export function getTripGroupNames(
  trip: Pick<PickupTrip, 'householdIds'>,
  households: Household[],
): string {
  return trip.householdIds
    .map((id) => households.find((h) => h.id === id)?.groupName)
    .filter(Boolean)
    .join(' + ');
}
