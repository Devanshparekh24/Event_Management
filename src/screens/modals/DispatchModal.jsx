import { router, useLocalSearchParams } from 'expo-router';

import { DispatchTripForm } from '@/components/host/DispatchTripForm';
import { ModalShell } from '@/components/ui/ModalShell';
import {
  useDispatchTripMutation,
  usePickupTripsQuery,
} from '@/hooks/queries/use-operations-queries';
import { useAppStore } from '@/store/use-app-store';

export default function DispatchModal() {
  const { tripId } = useLocalSearchParams();
  const { data: pickupTrips = [] } = usePickupTripsQuery();
  const dispatchTripMutation = useDispatchTripMutation();
  const showToast = useAppStore((s) => s.showToast);

  const trip = pickupTrips.find((t) => t.id === tripId) || pickupTrips[0];

  const handleSave = async (data) => {
    await dispatchTripMutation.mutateAsync({
      tripId: trip.id,
      ...data,
    });
    showToast(`Driver ${data.driverName} assigned & synced to Guest Concierge!`);
    router.back();
  };

  return (
    <ModalShell
      title={`Assign Chauffeur (${trip.batchCode})`}
      subtitle={trip.hub}
    >
      <DispatchTripForm
        key={trip.id}
        trip={trip}
        loading={dispatchTripMutation.isPending}
        onSubmit={handleSave}
      />
    </ModalShell>
  );
}
