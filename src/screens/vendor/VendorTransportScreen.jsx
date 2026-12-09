import { router } from 'expo-router';

import { PickupTripCard } from '@/components/host/PickupTripCard';
import { ResponsiveGrid } from '@/components/ui/ResponsiveGrid';
import { ScreenShell } from '@/components/ui/ScreenShell';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';
import { usePickupTripsQuery } from '@/hooks/queries/use-operations-queries';

export default function VendorTransportScreen() {
  const { data: pickupTrips = [] } = usePickupTripsQuery();
  const { data: households = [] } = useHouseholdsQuery();

  return (
    <ScreenShell
      badge="Transport Portal"
      subtitle="Room numbers & budgets hidden"
      title="Bikaner Fleet & Travels"
    >
      <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
        {pickupTrips.map((trip) => {
          const groupNames = trip.householdIds
            .map((id) => households.find((h) => h.id === id)?.groupName)
            .filter(Boolean)
            .join(' + ');
          return (
            <PickupTripCard
              key={trip.id}
              trip={trip}
              groupNames={groupNames}
              onDispatchPress={() =>
                router.push({
                  pathname: '/modals/dispatch',
                  params: { tripId: trip.id },
                })
              }
            />
          );
        })}
      </ResponsiveGrid>
    </ScreenShell>
  );
}
