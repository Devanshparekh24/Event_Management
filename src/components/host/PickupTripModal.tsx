import { AlertTriangle, Car, Pencil, Trash2 } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { AppModal } from '@/components/common/AppModal';
import { PickupTripForm } from '@/components/host/PickupTripForm';
import { AppButton } from '@/components/ui/AppButton';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';
import {
  useAddPickupTripMutation,
  useDeletePickupTripMutation,
  usePickupTripsQuery,
  useUpdatePickupTripMutation,
} from '@/hooks/queries/use-operations-queries';
import type { PickupTripInput } from '@/schemas/operations.schema';
import { useAppStore } from '@/store/use-app-store';
import type { PickupTrip, VehicleItem } from '@/types/models';

export interface PickupTripModalProps {
  visible: boolean;
  initialValues?: PickupTrip | null;
  preselectedVehicle?: VehicleItem | null;
  defaultCreator?: string;
  onClose: () => void;
}

export function PickupTripModal({
  visible,
  initialValues = null,
  preselectedVehicle = null,
  defaultCreator = '',
  onClose,
}: PickupTripModalProps) {
  const { data: households = [] } = useHouseholdsQuery();
  const { data: pickupTrips = [] } = usePickupTripsQuery();
  const addTripMutation = useAddPickupTripMutation();
  const updateTripMutation = useUpdatePickupTripMutation();
  const showToast = useAppStore((s) => s.showToast);

  const isEditing = Boolean(initialValues);
  const isSaving = addTripMutation.isPending || updateTripMutation.isPending;
  const nextBatchCode = `BATCH-${String(pickupTrips.length + 1).padStart(2, '0')}`;

  const handleSave = async (data: PickupTripInput) => {
    if (isEditing && initialValues) {
      await updateTripMutation.mutateAsync({
        tripId: initialValues.id,
        updates: data,
      });
      onClose();
      showToast(
        `Updated ${data.batchCode} (${data.tripDate} • ${data.tripTime}).`,
      );
      return;
    }

    await addTripMutation.mutateAsync(data);
    onClose();
    showToast(
      `Assigned guests to ${data.vehicle} for ${data.tripDate} • ${data.tripTime}!`,
    );
  };

  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      placement="sheet"
      badge="Vehicle & Guest Schedule"
      title={
        isEditing
          ? `Edit Trip (${initialValues?.batchCode})`
          : preselectedVehicle
            ? `Assign Guests • ${preselectedVehicle.plateNo}`
            : 'Assign Guest to Vehicle'
      }
      subtitle={
        isEditing
          ? initialValues?.hub
          : preselectedVehicle
            ? `${preselectedVehicle.name} (${preselectedVehicle.seats} Seats)`
            : 'Select vehicle, date, time & guest groups'
      }
      icon={
        isEditing ? (
          <Pencil color="#FBBF24" size={17} />
        ) : (
          <Car color="#FBBF24" size={18} />
        )
      }
    >
      {visible ? (
        <PickupTripForm
          key={`${initialValues?.id || 'create'}-${preselectedVehicle?.id || 'any'}`}
          initialValues={initialValues}
          preselectedVehicle={preselectedVehicle}
          households={households}
          defaultCreator={defaultCreator}
          nextBatchCode={nextBatchCode}
          loading={isSaving}
          onCancel={onClose}
          onSubmit={handleSave}
        />
      ) : null}
    </AppModal>
  );
}

export interface PickupTripDeleteModalProps {
  trip: PickupTrip | null;
  onClose: () => void;
}

export function PickupTripDeleteModal({
  trip,
  onClose,
}: PickupTripDeleteModalProps) {
  const deleteTripMutation = useDeletePickupTripMutation();
  const showToast = useAppStore((s) => s.showToast);

  const handleDelete = async () => {
    if (!trip) return;
    await deleteTripMutation.mutateAsync(trip.id);
    onClose();
    showToast(`Deleted trip ${trip.batchCode}.`, 'amber');
  };

  return (
    <AppModal
      visible={Boolean(trip)}
      onClose={onClose}
      placement="sheet"
      badge="Confirm Removal"
      title="Delete Trip?"
      subtitle={trip ? `${trip.batchCode} • ${trip.hub}` : ''}
      icon={<AlertTriangle color="#FB7185" size={18} />}
      footer={
        <View className="flex-row gap-2">
          <AppButton
            label="Cancel"
            variant="outline"
            size="md"
            fullWidth={false}
            disabled={deleteTripMutation.isPending}
            onPress={onClose}
            className="flex-1"
          />
          <AppButton
            label="Delete Trip"
            variant="danger"
            size="md"
            fullWidth={false}
            loading={deleteTripMutation.isPending}
            leftIcon={<Trash2 color="#FFFFFF" size={14} />}
            onPress={handleDelete}
            className="flex-1"
          />
        </View>
      }
    >
      {trip ? (
        <View className="gap-2">
          <Text className="text-xs font-bold text-slate-900 dark:text-white">
            Remove {trip.batchCode} ({trip.window})?
          </Text>
          <Text className="text-xs leading-5 text-slate-600 dark:text-slate-300">
            Created by {trip.createdBy || 'Logistics Team'}. Any assigned guest
            groups will no longer see this trip in Guest Concierge.
          </Text>
        </View>
      ) : null}
    </AppModal>
  );
}
