import { useState } from 'react';
import { View } from 'react-native';

import { FormActionFooter } from '@/components/common/FormActionFooter';
import { AppInput } from '@/components/ui/AppInput';
import { type DispatchInput, dispatchSchema } from '@/schemas/operations.schema';
import { useAppStore } from '@/store/use-app-store';
import type { PickupTrip } from '@/types/models';
import { validateWithZod } from '@/utils/validation';

export interface DispatchTripFormProps {
  trip: PickupTrip;
  loading?: boolean;
  onCancel?: () => void;
  onSubmit: (data: DispatchInput) => void | Promise<void>;
}

export function DispatchTripForm({
  trip,
  loading = false,
  onCancel,
  onSubmit,
}: DispatchTripFormProps) {
  const showToast = useAppStore((s) => s.showToast);

  const [driverName, setDriverName] = useState(
    trip?.driverName || 'Kishan Lal Bishnoi',
  );
  const [driverPhone, setDriverPhone] = useState(
    trip?.driverPhone || '+91 94144 62109',
  );
  const [plateNo, setPlateNo] = useState(trip?.plateNo || 'RJ-07-TA-9104');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const handleSave = () => {
    const result = validateWithZod(dispatchSchema, {
      driverName,
      driverPhone,
      plateNo,
    });
    if (!result.success) {
      setErrors(result.errors);
      showToast(result.firstError, 'amber');
      return;
    }

    setErrors({});
    onSubmit(result.data);
  };

  return (
    <View className="gap-3">
      <AppInput
        label="Driver Name"
        required
        value={driverName}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, driverName: undefined }));
          setDriverName(val);
        }}
        placeholder="e.g. Kishan Lal Bishnoi"
        error={errors.driverName}
      />

      <AppInput
        label="Driver Mobile"
        required
        value={driverPhone}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, driverPhone: undefined }));
          setDriverPhone(val);
        }}
        placeholder="+91 94..."
        keyboardType="phone-pad"
        error={errors.driverPhone}
      />

      <AppInput
        label="Vehicle Plate No."
        required
        value={plateNo}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, plateNo: undefined }));
          setPlateNo(val);
        }}
        placeholder="RJ-07-TA-9104"
        error={errors.plateNo}
      />

      <FormActionFooter
        submitLabel={
          onCancel
            ? 'Confirm & Sync'
            : 'Confirm Dispatch & Sync to Guest App'
        }
        submitVariant="success"
        onSubmit={handleSave}
        onCancel={onCancel}
        loading={loading}
      />
    </View>
  );
}
