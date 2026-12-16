import { router, useLocalSearchParams } from 'expo-router';

import { DispatchTripForm } from '@/components/host/DispatchTripForm';
import { ModalShell } from '@/components/ui/ModalShell';
import {
  useDispatchTripMutation,
  usePickupTripsQuery,
} from '@/hooks/queries/use-operations-queries';
import type { DispatchInput } from '@/schemas/operations.schema';
import { useAppStore } from '@/store/use-app-store';

export default function DispatchModal() {
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  const resolvedTripId = Array.isArray(tripId) ? tripId[0] : tripId;
  const { data: pickupTrips = [] } = usePickupTripsQuery();
  const dispatchTripMutation = useDispatchTripMutation();
  const showToast = useAppStore((s) => s.showToast);

  const trip =
    pickupTrips.find((t) => t.id === resolvedTripId) || pickupTrips[0];

  const handleSave = async (data: DispatchInput) => {
    await dispatchTripMutation.mutateAsync({
      tripId: trip.id,
      ...data,
    });
    showToast(
      `Driver ${data.driverName} assigned & synced to Guest Concierge!`,
    );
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
