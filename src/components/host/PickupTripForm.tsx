import { AlertTriangle, CarFront } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { Badge } from '@/components/ui/Badge';
import { ChipSelector } from '@/components/ui/ChipSelector';
import { useActiveEvent } from '@/hooks/queries/use-event-queries';
import {
  usePickupTripsQuery,
  useVehiclesQuery,
} from '@/hooks/queries/use-operations-queries';
import {
  type PickupTripInput,
  pickupTripSchema,
} from '@/schemas/operations.schema';
import { useAppStore } from '@/store/use-app-store';
import type {
  Household,
  PickupTrip,
  TripDirection,
  VehicleItem,
} from '@/types/models';
import { validateWithZod } from '@/utils/validation';

const DIRECTION_OPTIONS: { value: TripDirection; label: string }[] = [
  { value: 'ARRIVAL PICKUP', label: 'Arrival Pickup' },
  { value: 'DEPARTURE DROP', label: 'Departure Drop' },
];

const TIME_PRESETS = [
  '09:00 AM',
  '10:30 AM',
  '02:00 PM',
  '06:30 PM',
  '09:00 PM',
];

function extractInitialDate(initialValues: PickupTrip | null) {
  if (initialValues?.tripDate) return initialValues.tripDate;
  if (initialValues?.window?.includes('•')) {
    return initialValues.window.split('•')[0].trim();
  }
  return '26 Jan';
}

function extractInitialTime(initialValues: PickupTrip | null) {
  if (initialValues?.tripTime) return initialValues.tripTime;
  if (initialValues?.window?.includes('•')) {
    return initialValues.window.split('•')[1].trim();
  }
  return '10:30 AM';
}

export interface PickupTripFormProps {
  initialValues?: PickupTrip | null;
  preselectedVehicle?: VehicleItem | null;
  households?: Household[];
  defaultCreator?: string;
  nextBatchCode?: string;
  loading?: boolean;
  onCancel?: () => void;
  onSubmit: (data: PickupTripInput) => void | Promise<void>;
}

export function PickupTripForm({
  initialValues = null,
  preselectedVehicle = null,
  households = [],
  defaultCreator = '',
  nextBatchCode = 'BATCH-04',
  loading = false,
  onCancel,
  onSubmit,
}: PickupTripFormProps) {
  const showToast = useAppStore((s) => s.showToast);
  const { activeTemplate } = useActiveEvent();
  const { data: vehicles = [] } = useVehiclesQuery();
  const { data: pickupTrips = [] } = usePickupTripsQuery();
  const isEditing = Boolean(initialValues);

  const initialVehicle =
    preselectedVehicle ||
    vehicles.find((v) => v.id === initialValues?.vehicleId) ||
    vehicles.find(
      (v) =>
        initialValues?.plateNo &&
        v.plateNo.toUpperCase() === initialValues.plateNo.toUpperCase(),
    ) ||
    vehicles[0] ||
    null;

  const [batchCode, setBatchCode] = useState(
    initialValues?.batchCode || nextBatchCode,
  );
  const [direction, setDirection] = useState<TripDirection>(
    initialValues?.direction || 'ARRIVAL PICKUP',
  );
  const [hub, setHub] = useState(initialValues?.hub || 'Bikaner Jn. (BKN)');
  const [tripDate, setTripDate] = useState(() =>
    extractInitialDate(initialValues),
  );
  const [tripTime, setTripTime] = useState(() =>
    extractInitialTime(initialValues),
  );
  const [vehicleId, setVehicleId] = useState(initialVehicle?.id || '');
  const [vehicle, setVehicle] = useState(
    initialValues?.vehicle ||
      initialVehicle?.name ||
      'Toyota Innova Crysta (AC)',
  );
  const [householdIds, setHouseholdIds] = useState<string[]>(
    initialValues?.householdIds?.length
      ? initialValues.householdIds
      : households[0]?.id
        ? [households[0].id]
        : [],
  );
  const [createdBy, setCreatedBy] = useState(
    initialValues?.createdBy || defaultCreator,
  );
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === vehicleId) || null,
    [vehicles, vehicleId],
  );

  const datePresets = useMemo(() => {
    const dates = activeTemplate.subEvents.map((se) => se.date);
    return Array.from(new Set(['25 Jan', ...dates, '29 Jan']));
  }, [activeTemplate.subEvents]);

  const toggleHousehold = (hhId: string) => {
    setErrors((e) => ({ ...e, householdIds: undefined }));
    setHouseholdIds((prev) =>
      prev.includes(hhId) ? prev.filter((id) => id !== hhId) : [...prev, hhId],
    );
  };

  const handleSelectVehicle = (nextId: string) => {
    const found = vehicles.find((v) => v.id === nextId);
    setVehicleId(nextId);
    if (found) {
      setErrors((e) => ({ ...e, vehicle: undefined }));
      setVehicle(found.name);
    }
  };

  const selectedPax = households
    .filter((h) => householdIds.includes(h.id))
    .reduce((sum, h) => sum + (h.paxCount || 0), 0);

  const seatLimit = selectedVehicle?.seats || 0;
  const exceedsSeats = seatLimit > 0 && selectedPax > seatLimit;

  const editingId = initialValues?.id || null;

  const scheduleConflict = useMemo(() => {
    if (!vehicleId || !tripDate.trim() || !tripTime.trim()) return null;
    const targetDate = tripDate.trim().toLowerCase();
    const targetTime = tripTime.trim().toLowerCase();

    return (
      pickupTrips.find((t) => {
        if (editingId && t.id === editingId) return false;
        const matchesVeh =
          t.vehicleId === vehicleId ||
          (selectedVehicle?.plateNo &&
            t.plateNo?.toUpperCase() === selectedVehicle.plateNo.toUpperCase());
        if (!matchesVeh) return false;
        const tDate = (t.tripDate || t.window?.split('•')[0] || '')
          .trim()
          .toLowerCase();
        const tTime = (t.tripTime || t.window?.split('•')[1] || '')
          .trim()
          .toLowerCase();
        return tDate === targetDate && tTime === targetTime;
      }) || null
    );
  }, [pickupTrips, vehicleId, tripDate, tripTime, editingId, selectedVehicle]);

  const handleSave = () => {
    const result = validateWithZod(pickupTripSchema, {
      batchCode,
      direction,
      hub,
      tripDate,
      tripTime,
      vehicleId,
      vehicle,
      householdIds,
      createdBy,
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
      <View className="flex-row gap-2">
        <AppInput
          label="Batch Code"
          required
          value={batchCode}
          onChangeText={(val) => {
            setErrors((e) => ({ ...e, batchCode: undefined }));
            setBatchCode(val);
          }}
          placeholder="BATCH-04"
          error={errors.batchCode}
          className="w-32"
        />
        <AppInput
          label="Created By (Made By)"
          required
          value={createdBy}
          onChangeText={(val) => {
            setErrors((e) => ({ ...e, createdBy: undefined }));
            setCreatedBy(val);
          }}
          placeholder="Host / Vendor"
          error={errors.createdBy}
          className="flex-1"
        />
      </View>

      {vehicles.length > 0 ? (
        <View className="gap-1.5">
          <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
            Select Fleet Vehicle *
          </Text>
          <ChipSelector
            items={vehicles.map((v) => ({
              value: v.id,
              label: `${v.plateNo} • ${v.name.split(' ')[0]} (${v.seats}s)`,
            }))}
            selectedValue={vehicleId}
            onSelect={handleSelectVehicle}
            accentTone="amber"
          />
          {selectedVehicle ? (
            <View className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex-row items-center justify-between gap-2">
              <View className="flex-row items-center gap-2 flex-1">
                <CarFront color="#F59E0B" size={14} />
                <View className="flex-1">
                  <Text
                    numberOfLines={1}
                    className="text-[11px] font-extrabold text-navy-900 dark:text-white"
                  >
                    {selectedVehicle.name} ({selectedVehicle.plateNo})
                  </Text>
                  <Text
                    numberOfLines={1}
                    className="text-[10px] text-slate-500 dark:text-slate-400"
                  >
                    Driver: {selectedVehicle.driverName} •{' '}
                    {selectedVehicle.driverPhone}
                  </Text>
                </View>
              </View>
              <Badge
                label={`${selectedPax}/${selectedVehicle.seats} Seats`}
                tone={exceedsSeats ? 'rose' : 'emerald'}
              />
            </View>
          ) : null}
        </View>
      ) : null}

      <View className="gap-1.5">
        <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
          Particular Date *
        </Text>
        <ChipSelector
          items={datePresets}
          selectedValue={tripDate}
          onSelect={(val) => {
            setErrors((e) => ({ ...e, tripDate: undefined }));
            setTripDate(val);
          }}
          accentTone="navy"
        />
        <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mt-1">
          Particular Time *
        </Text>
        <ChipSelector
          items={TIME_PRESETS}
          selectedValue={tripTime}
          onSelect={(val) => {
            setErrors((e) => ({ ...e, tripTime: undefined }));
            setTripTime(val);
          }}
          accentTone="amber"
        />
      </View>

      <View className="flex-row gap-2">
        <AppInput
          label="Trip Date"
          required
          value={tripDate}
          onChangeText={(val) => {
            setErrors((e) => ({ ...e, tripDate: undefined }));
            setTripDate(val);
          }}
          placeholder="26 Jan"
          error={errors.tripDate}
          className="flex-1"
        />
        <AppInput
          label="Trip Time"
          required
          value={tripTime}
          onChangeText={(val) => {
            setErrors((e) => ({ ...e, tripTime: undefined }));
            setTripTime(val);
          }}
          placeholder="10:30 AM"
          error={errors.tripTime}
          className="flex-1"
        />
      </View>

      {scheduleConflict ? (
        <View className="flex-row items-center gap-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-700/50">
          <AlertTriangle color="#D97706" size={14} />
          <Text className="text-[10.5px] font-bold text-amber-900 dark:text-amber-200 flex-1">
            Slot note: {selectedVehicle?.plateNo || vehicle} is already assigned
            to {scheduleConflict.batchCode} at {tripDate} • {tripTime}.
          </Text>
        </View>
      ) : null}

      <View className="gap-1.5">
        <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
          Direction & Pickup Hub *
        </Text>
        <ChipSelector
          items={DIRECTION_OPTIONS}
          selectedValue={direction}
          onSelect={setDirection}
          accentTone="navy"
          wrap
        />
        <AppInput
          value={hub}
          onChangeText={(val) => {
            setErrors((e) => ({ ...e, hub: undefined }));
            setHub(val);
          }}
          placeholder="Bikaner Jn. (BKN) / Airport / Venue"
          error={errors.hub}
        />
      </View>

      <View className="gap-1.5">
        <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
          Assign Guest / Groups ({selectedPax} Pax selected) *
        </Text>
        <ChipSelector
          items={households.map((hh) => ({
            value: hh.id,
            label: `${hh.groupName} (${hh.paxCount})`,
          }))}
          selectedValue={householdIds}
          onSelect={toggleHousehold}
          accentTone="amber"
          wrap
        />
        {exceedsSeats && selectedVehicle ? (
          <Text className="text-[10.5px] font-semibold text-amber-700 dark:text-amber-300">
            Selected guests ({selectedPax} Pax) exceed {selectedVehicle.seats}{' '}
            vehicle seats.
          </Text>
        ) : null}
        {errors.householdIds ? (
          <Text className="text-[10.5px] font-semibold text-rose-600 dark:text-rose-400">
            {errors.householdIds}
          </Text>
        ) : null}
      </View>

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
          label={
            isEditing
              ? 'Save Schedule'
              : preselectedVehicle
                ? `Assign to ${preselectedVehicle.plateNo}`
                : 'Assign Guest & Schedule'
          }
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
