import { useState } from 'react';
import { Text, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { ChipSelector } from '@/components/ui/ChipSelector';
import { type VehicleInput, vehicleSchema } from '@/schemas/operations.schema';
import { useAppStore } from '@/store/use-app-store';
import type {
  VehicleAcType,
  VehicleCategory,
  VehicleFuelType,
  VehicleItem,
  VehicleStatus,
} from '@/types/models';
import { validateWithZod } from '@/utils/validation';

const CATEGORY_OPTIONS: VehicleCategory[] = [
  'SUV / MPV',
  'Tempo Traveller',
  'Luxury Sedan',
  'Coach / Bus',
];
const FUEL_OPTIONS: VehicleFuelType[] = ['Diesel', 'Petrol', 'CNG', 'EV'];
const AC_OPTIONS: VehicleAcType[] = [
  'Dual AC',
  'Climate Control',
  'Standard AC',
  'Non-AC',
];
const STATUS_OPTIONS: { value: VehicleStatus; label: string }[] = [
  { value: 'AVAILABLE', label: 'Available' },
  { value: 'ON_TRIP', label: 'On Trip' },
  { value: 'MAINTENANCE', label: 'Maintenance' },
];

export interface VehicleFormProps {
  initialValues?: VehicleItem | null;
  loading?: boolean;
  onCancel?: () => void;
  onSubmit: (data: VehicleInput) => void | Promise<void>;
}

export function VehicleForm({
  initialValues = null,
  loading = false,
  onCancel,
  onSubmit,
}: VehicleFormProps) {
  const showToast = useAppStore((s) => s.showToast);
  const isEditing = Boolean(initialValues);

  const [name, setName] = useState(initialValues?.name || '');
  const [category, setCategory] = useState<VehicleCategory>(
    (initialValues?.category as VehicleCategory) || 'SUV / MPV',
  );
  const [plateNo, setPlateNo] = useState(initialValues?.plateNo || '');
  const [seats, setSeats] = useState(
    initialValues?.seats ? String(initialValues.seats) : '6',
  );
  const [fuelType, setFuelType] = useState<VehicleFuelType>(
    (initialValues?.fuelType as VehicleFuelType) || 'Diesel',
  );
  const [acType, setAcType] = useState<VehicleAcType>(
    (initialValues?.acType as VehicleAcType) || 'Climate Control',
  );
  const [color, setColor] = useState(initialValues?.color || 'Pearl White');
  const [luggageCapacity, setLuggageCapacity] = useState(
    initialValues?.luggageCapacity || '5 Bags',
  );
  const [driverName, setDriverName] = useState(
    initialValues?.driverName || '',
  );
  const [driverPhone, setDriverPhone] = useState(
    initialValues?.driverPhone || '',
  );
  const [ownerAgency, setOwnerAgency] = useState(
    initialValues?.ownerAgency || 'Bikaner Fleet & Travels',
  );
  const [status, setStatus] = useState<VehicleStatus>(
    initialValues?.status || 'AVAILABLE',
  );
  const [notes, setNotes] = useState(initialValues?.notes || '');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const clearFieldError = (field: string) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSave = () => {
    const result = validateWithZod(vehicleSchema, {
      name,
      category,
      plateNo,
      seats,
      fuelType,
      acType,
      color,
      luggageCapacity,
      driverName,
      driverPhone,
      ownerAgency,
      status,
      notes,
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
        label="Vehicle Model / Name"
        required
        value={name}
        onChangeText={(val) => {
          clearFieldError('name');
          setName(val);
        }}
        placeholder="e.g. Toyota Innova Crysta (AC)"
        error={errors.name}
      />

      <View className="flex-row gap-2">
        <AppInput
          label="Registration Plate"
          required
          value={plateNo}
          onChangeText={(val) => {
            clearFieldError('plateNo');
            setPlateNo(val);
          }}
          placeholder="RJ-07-TA-9104"
          error={errors.plateNo}
          className="flex-1"
        />
        <AppInput
          label="Seats"
          required
          value={seats}
          onChangeText={(val) => {
            clearFieldError('seats');
            setSeats(val.replace(/[^\d]/g, ''));
          }}
          placeholder="6"
          keyboardType="number-pad"
          error={errors.seats}
          className="w-24"
        />
      </View>

      <View className="gap-1.5">
        <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
          Vehicle Category *
        </Text>
        <ChipSelector
          items={CATEGORY_OPTIONS}
          selectedValue={category}
          onSelect={setCategory}
          accentTone="amber"
          wrap
        />
      </View>

      <View className="gap-1.5">
        <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
          Fuel & AC Specs
        </Text>
        <ChipSelector
          items={FUEL_OPTIONS}
          selectedValue={fuelType}
          onSelect={setFuelType}
          accentTone="navy"
          wrap
        />
        <ChipSelector
          items={AC_OPTIONS}
          selectedValue={acType}
          onSelect={setAcType}
          accentTone="amber"
          wrap
        />
      </View>

      <View className="flex-row gap-2">
        <AppInput
          label="Exterior Color"
          value={color}
          onChangeText={setColor}
          placeholder="Pearl White"
          className="flex-1"
        />
        <AppInput
          label="Luggage Capacity"
          value={luggageCapacity}
          onChangeText={setLuggageCapacity}
          placeholder="5 Bags"
          className="flex-1"
        />
      </View>

      <View className="flex-row gap-2">
        <AppInput
          label="Assigned Driver Name"
          required
          value={driverName}
          onChangeText={(val) => {
            clearFieldError('driverName');
            setDriverName(val);
          }}
          placeholder="Driver name"
          error={errors.driverName}
          className="flex-1"
        />
        <AppInput
          label="Driver Mobile"
          required
          value={driverPhone}
          onChangeText={(val) => {
            clearFieldError('driverPhone');
            setDriverPhone(val);
          }}
          placeholder="+91 98..."
          keyboardType="phone-pad"
          error={errors.driverPhone}
          className="flex-1"
        />
      </View>

      <AppInput
        label="Fleet Agency / Owner"
        required
        value={ownerAgency}
        onChangeText={(val) => {
          clearFieldError('ownerAgency');
          setOwnerAgency(val);
        }}
        placeholder="Bikaner Fleet & Travels"
        error={errors.ownerAgency}
      />

      <View className="gap-1.5">
        <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
          Current Status
        </Text>
        <ChipSelector
          items={STATUS_OPTIONS}
          selectedValue={status}
          onSelect={setStatus}
          accentTone="navy"
          wrap
        />
      </View>

      <AppInput
        label="Vehicle Notes (Optional)"
        value={notes}
        onChangeText={(val) => {
          clearFieldError('notes');
          setNotes(val);
        }}
        placeholder="e.g. Luggage carrier, VIP welcome kit"
        multiline
        numberOfLines={2}
        error={errors.notes}
      />

      <View className="flex-row gap-2 pt-1">
        {onCancel ? (
          <AppButton
            label="Cancel"
            onPress={onCancel}
            variant="outline"
            size="md"
            fullWidth={false}
            disabled={loading}
            className="flex-1"
          />
        ) : null}
        <AppButton
          label={isEditing ? 'Save Vehicle' : 'Add Vehicle'}
          onPress={handleSave}
          variant="primary"
          size="md"
          fullWidth={!onCancel}
          loading={loading}
          className={onCancel ? 'flex-1' : ''}
        />
      </View>
    </View>
  );
}
