import { Car } from 'lucide-react-native';

import { AppModal } from '@/components/common/AppModal';
import { DispatchTripForm } from '@/components/host/DispatchTripForm';
import { useDispatchTripMutation } from '@/hooks/queries/use-operations-queries';
import type { DispatchInput } from '@/schemas/operations.schema';
import { useAppStore } from '@/store/use-app-store';
import type { PickupTrip } from '@/types/models';

export interface PickupDispatchModalProps {
  trip: PickupTrip | null;
  onClose: () => void;
}

export function PickupDispatchModal({ trip, onClose }: PickupDispatchModalProps) {
  const dispatchTripMutation = useDispatchTripMutation();
  const showToast = useAppStore((s) => s.showToast);

  const handleSubmit = async (data: DispatchInput) => {
    if (!trip) return;
    await dispatchTripMutation.mutateAsync({
      tripId: trip.id,
      ...data,
    });
    onClose();
    showToast(
      `Driver ${data.driverName} assigned & synced to Guest Concierge!`,
    );
  };

  return (
    <AppModal
      visible={Boolean(trip)}
      onClose={onClose}
      placement="sheet"
      badge="Fleet Dispatch"
      title={trip ? `Assign Chauffeur (${trip.batchCode})` : 'Assign Chauffeur'}
      subtitle={trip ? `${trip.hub} • ${trip.vehicle}` : ''}
      icon={<Car color="#FBBF24" size={18} />}
    >
      {trip ? (
        <DispatchTripForm
          key={trip.id}
          trip={trip}
          loading={dispatchTripMutation.isPending}
          onCancel={onClose}
          onSubmit={handleSubmit}
        />
      ) : null}
    </AppModal>
  );
}
