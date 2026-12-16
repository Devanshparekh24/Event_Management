import { AlertTriangle, CarFront, Pencil, Trash2 } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { AppModal } from '@/components/common/AppModal';
import { VehicleForm } from '@/components/host/VehicleForm';
import { AppButton } from '@/components/ui/AppButton';
import {
  useAddVehicleMutation,
  useDeleteVehicleMutation,
  useUpdateVehicleMutation,
} from '@/hooks/queries/use-operations-queries';
import { useAppStore } from '@/store/use-app-store';

export function VehicleModal({ visible, initialValues = null, onClose }) {
  const addVehicleMutation = useAddVehicleMutation();
  const updateVehicleMutation = useUpdateVehicleMutation();
  const showToast = useAppStore((s) => s.showToast);

  const isEditing = Boolean(initialValues);
  const isSaving =
    addVehicleMutation.isPending || updateVehicleMutation.isPending;

  const handleSave = async (data) => {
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

export function VehicleDeleteModal({ vehicle, onClose, onDeleted }) {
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
    <AppModal
      visible={Boolean(vehicle)}
      onClose={onClose}
      placement="sheet"
      badge="Confirm Removal"
      title="Remove Vehicle?"
      subtitle={vehicle ? `${vehicle.name} • ${vehicle.plateNo}` : ''}
      icon={<AlertTriangle color="#FB7185" size={18} />}
      footer={
        <View className="flex-row gap-2">
          <AppButton
            label="Cancel"
            variant="outline"
            size="md"
            fullWidth={false}
            disabled={deleteVehicleMutation.isPending}
            onPress={onClose}
            className="flex-1"
          />
          <AppButton
            label="Remove"
            variant="danger"
            size="md"
            fullWidth={false}
            loading={deleteVehicleMutation.isPending}
            leftIcon={<Trash2 color="#FFFFFF" size={14} />}
            onPress={handleDelete}
            className="flex-1"
          />
        </View>
      }
    >
      {vehicle ? (
        <View className="gap-2">
          <Text className="text-xs font-bold text-slate-900 dark:text-white">
            Remove &ldquo;{vehicle.name}&rdquo; ({vehicle.plateNo})?
          </Text>
          <Text className="text-xs leading-5 text-slate-600 dark:text-slate-300">
            Assigned driver: {vehicle.driverName}. This vehicle will be removed
            from the fleet directory.
          </Text>
        </View>
      ) : null}
    </AppModal>
  );
}
