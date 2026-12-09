import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { ModalShell } from '@/components/ui/ModalShell';
import {
  useDispatchTripMutation,
  usePickupTripsQuery,
} from '@/hooks/queries/use-operations-queries';
import { dispatchSchema } from '@/schemas/operations.schema';
import { useAppStore } from '@/store/use-app-store';
import { validateWithZod } from '@/utils/validation';

export default function DispatchModal() {
  const { tripId } = useLocalSearchParams();
  const { data: pickupTrips = [] } = usePickupTripsQuery();
  const dispatchTripMutation = useDispatchTripMutation();
  const showToast = useAppStore((s) => s.showToast);

  const trip = pickupTrips.find((t) => t.id === tripId) || pickupTrips[0];

  const [driverName, setDriverName] = useState(
    trip?.driverName || 'Kishan Lal Bishnoi',
  );
  const [driverPhone, setDriverPhone] = useState(
    trip?.driverPhone || '+91 94144 62109',
  );
  const [plateNo, setPlateNo] = useState(trip?.plateNo || 'RJ-07-TA-9104');
  const [errors, setErrors] = useState({});

  const handleSave = async () => {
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
    await dispatchTripMutation.mutateAsync({
      tripId: trip.id,
      ...result.data,
    });
    showToast(`Driver ${result.data.driverName} assigned & synced to Guest Concierge!`);
    router.back();
  };

  return (
    <ModalShell
      title={`Assign Chauffeur (${trip.batchCode})`}
      subtitle={trip.hub}
    >
      <AppInput
        label="Driver Name"
        required
        value={driverName}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, driverName: undefined }));
          setDriverName(val);
        }}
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
        error={errors.plateNo}
      />
      <AppButton
        label="Confirm Dispatch & Sync to Guest App"
        onPress={handleSave}
        variant="success"
        className="mt-1"
      />
    </ModalShell>
  );
}
