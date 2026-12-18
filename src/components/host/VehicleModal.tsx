import { CarFront, Pencil } from 'lucide-react-native';

import { AppModal } from '@/components/common/AppModal';
import { ConfirmDeleteModal } from '@/components/common/ConfirmDeleteModal';
import { VehicleForm } from '@/components/host/VehicleForm';
import {
  useAddVehicleMutation,
  useDeleteVehicleMutation,
  useUpdateVehicleMutation,
} from '@/hooks/queries/use-operations-queries';
import type { VehicleInput } from '@/schemas/operations.schema';
import { useAppStore } from '@/store/use-app-store';
import type { VehicleItem } from '@/types/models';

export interface VehicleModalProps {
  visible: boolean;
  initialValues?: VehicleItem | null;
  onClose: () => void;
}

export function VehicleModal({
  visible,
  initialValues = null,
  onClose,
}: VehicleModalProps) {
  const addVehicleMutation = useAddVehicleMutation();
  const updateVehicleMutation = useUpdateVehicleMutation();
  const showToast = useAppStore((s) => s.showToast);

  const isEditing = Boolean(initialValues);
  const isSaving =
    addVehicleMutation.isPending || updateVehicleMutation.isPending;

  const handleSave = async (data: VehicleInput) => {
    if (isEditing && initialValues) {
      await updateVehicleMutation.mutateAsync({
        vehicleId: initialValues.id,
        updates: data,
      });
      onClose();
      showToast(`Updated ${data.name} (${data.plateNo}).`);
      return;
    }

    await addVehicleMutation.mutateAsync(data);
    onClose();
    showToast(`Added ${data.name} (${data.plateNo}) to fleet!`);
  };

  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      placement="sheet"
      badge="Fleet Registry"
      title={isEditing ? `Edit ${initialValues?.plateNo}` : 'Add New Vehicle'}
      subtitle={
        isEditing
          ? initialValues?.name
          : 'Register vehicle specs, seating & assigned driver'
      }
      icon={
        isEditing ? (
          <Pencil color="#FBBF24" size={17} />
        ) : (
          <CarFront color="#FBBF24" size={18} />
        )
      }
    >
      {visible ? (
        <VehicleForm
          key={initialValues?.id || 'create-vehicle'}
          initialValues={initialValues}
          loading={isSaving}
          onCancel={onClose}
          onSubmit={handleSave}
        />
      ) : null}
    </AppModal>
  );
}

export interface VehicleDeleteModalProps {
  vehicle: VehicleItem | null;
  onClose: () => void;
  onDeleted?: () => void;
}

export function VehicleDeleteModal({
  vehicle,
  onClose,
  onDeleted,
}: VehicleDeleteModalProps) {
  const deleteVehicleMutation = useDeleteVehicleMutation();
  const showToast = useAppStore((s) => s.showToast);

  const handleDelete = async () => {
    if (!vehicle) return;
    await deleteVehicleMutation.mutateAsync(vehicle.id);
    onClose();
    showToast(`Removed ${vehicle.name} (${vehicle.plateNo}).`, 'amber');
    onDeleted?.();
  };

  return (
    <ConfirmDeleteModal
      visible={Boolean(vehicle)}
      onClose={onClose}
      onConfirm={handleDelete}
      title="Remove Vehicle?"
      subtitle={vehicle ? `${vehicle.name} • ${vehicle.plateNo}` : ''}
      headline={
        vehicle ? `Remove "${vehicle.name}" (${vehicle.plateNo})?` : ''
      }
      description={
        vehicle
          ? `Assigned driver: ${vehicle.driverName}. This vehicle will be removed from the fleet directory.`
          : ''
      }
      confirmLabel="Remove"
      loading={deleteVehicleMutation.isPending}
    />
  );
}
