import { router, useLocalSearchParams } from 'expo-router';
import {
  CarFront,
  Pencil,
  Phone,
  ShieldCheck,
  Trash2,
} from 'lucide-react-native';
import { useState } from 'react';
import { Text, View } from 'react-native';

import {
  AppButton,
  ChipSelector,
  EmptyState,
  HeroBannerCard,
  InfoRow,
  ListSection,
  ScreenShell,
  SectionCard,
  StatStrip,
} from '@/components/common';
import { PickupDispatchModal } from '@/components/host/PickupDispatchModal';
import { PickupTripCard } from '@/components/host/PickupTripCard';
import {
  PickupTripDeleteModal,
  PickupTripModal,
} from '@/components/host/PickupTripModal';
import { VEHICLE_STATUS_META } from '@/components/host/VehicleCard';
import {
  VehicleDeleteModal,
  VehicleModal,
} from '@/components/host/VehicleModal';
import { useThemeControl } from '@/context/theme-context';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';
import {
  usePickupTripsQuery,
  useUpdateVehicleMutation,
  useVehiclesQuery,
} from '@/hooks/queries/use-operations-queries';
import { useAppStore } from '@/store/use-app-store';
import type { PickupTrip, VehicleStatus } from '@/types/models';

const STATUS_SWITCH_ITEMS: { value: VehicleStatus; label: string }[] = [
  { value: 'AVAILABLE', label: 'Available' },
  { value: 'ON_TRIP', label: 'On Trip' },
  { value: 'MAINTENANCE', label: 'Maintenance' },
];

export default function VehicleDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const resolvedId = Array.isArray(id) ? id[0] : id;
  const { isDark } = useThemeControl();
  const { data: vehicles = [] } = useVehiclesQuery();
  const { data: pickupTrips = [] } = usePickupTripsQuery();
  const { data: households = [] } = useHouseholdsQuery();
  const updateVehicleMutation = useUpdateVehicleMutation();
  const currentUser = useAppStore((s) => s.currentUser);
  const showToast = useAppStore((s) => s.showToast);

  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [dispatchTrip, setDispatchTrip] = useState<PickupTrip | null>(null);
  const [tripModal, setTripModal] = useState<
    null | { mode: 'create' } | { mode: 'edit'; trip: PickupTrip }
  >(null);
  const [deletingTrip, setDeletingTrip] = useState<PickupTrip | null>(null);

  const vehicle = vehicles.find((v) => v.id === resolvedId);

  if (!vehicle) {
    return (
      <ScreenShell
        showBack
        badge="Vehicle Detail"
        title="Vehicle Not Found"
      >
        <EmptyState
          title="Vehicle Unavailable"
          subtitle="This vehicle may have been removed from the fleet."
          actionLabel="Back to Fleet"
          onAction={() => router.back()}
        />
      </ScreenShell>
    );
  }

  const statusMeta =
    VEHICLE_STATUS_META[vehicle.status] || VEHICLE_STATUS_META.AVAILABLE;

  const linkedTrips = pickupTrips.filter(
    (t) =>
      t.vehicleId === vehicle.id ||
      (t.plateNo &&
        t.plateNo.toUpperCase() === vehicle.plateNo.toUpperCase()) ||
      t.vehicle === vehicle.name,
  );

  const handleStatusChange = async (nextStatus: VehicleStatus) => {
    if (nextStatus === vehicle.status) return;
    await updateVehicleMutation.mutateAsync({
      vehicleId: vehicle.id,
      updates: { status: nextStatus },
    });
    const label = VEHICLE_STATUS_META[nextStatus]?.label || nextStatus;
    showToast(`${vehicle.plateNo} status updated to ${label}.`);
  };

  return (
    <>
      <ScreenShell
        showBack
        badge={vehicle.plateNo}
        subtitle={vehicle.category}
        title={vehicle.name}
      >
        <HeroBannerCard
          badge={vehicle.plateNo}
          rightBadge={statusMeta.label}
          title={vehicle.name}
          subtitle={`${vehicle.category} • ${vehicle.ownerAgency}`}
          icon={<CarFront color="#FBBF24" size={18} />}
        >
          <StatStrip
            items={[
              {
                label: 'Capacity',
                value: `${vehicle.seats} Seats`,
                tone: 'amber',
              },
              { label: 'Luggage', value: vehicle.luggageCapacity || '4 Bags' },
              {
                label: 'Linked Trips',
                value: String(linkedTrips.length),
                tone: 'emerald',
              },
            ]}
          />
        </HeroBannerCard>

        <SectionCard title="Quick Status" className="gap-2">
          <ChipSelector
            items={STATUS_SWITCH_ITEMS}
            selectedValue={vehicle.status}
            onSelect={handleStatusChange}
            accentTone="amber"
            wrap
          />
        </SectionCard>

        <SectionCard title="Vehicle Specifications" className="gap-2">
          <InfoRow label="Registration Plate" value={vehicle.plateNo} />
          <InfoRow label="Category" value={vehicle.category} />
          <InfoRow label="Seating Capacity" value={`${vehicle.seats} Guests`} />
          <InfoRow
            label="Fuel & Climate"
            value={`${vehicle.fuelType} • ${vehicle.acType}`}
          />
          <InfoRow label="Exterior Color" value={vehicle.color || 'White'} />
          <InfoRow
            label="Luggage Capacity"
            value={vehicle.luggageCapacity || '4 Bags'}
          />
          <InfoRow label="Fleet Agency" value={vehicle.ownerAgency} />
          {vehicle.notes ? (
            <View className="mt-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700">
              <Text className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Fleet Notes
              </Text>
              <Text className="text-xs text-slate-700 dark:text-slate-200 mt-0.5">
                {vehicle.notes}
              </Text>
            </View>
          ) : null}
        </SectionCard>

        <SectionCard className="gap-2">
          <View className="flex-row items-center gap-2">
            <View className="w-9 h-9 rounded-xl bg-navy-900 dark:bg-navy-800 items-center justify-center">
              <ShieldCheck color="#FBBF24" size={17} />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
                Assigned Chauffeur
              </Text>
              <Text className="text-[11px] text-slate-500 dark:text-slate-400">
                {vehicle.driverName}
              </Text>
            </View>
            <View className="flex-row items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30">
              <Phone color={isDark ? '#6EE7B7' : '#047857'} size={11} />
              <Text className="text-[10.5px] font-bold text-emerald-800 dark:text-emerald-300">
                {vehicle.driverPhone}
              </Text>
            </View>
          </View>
        </SectionCard>

        <ListSection
          title={`Assigned Trips (${linkedTrips.length})`}
          actionLabel="+ Assign Guest"
          onAction={() => setTripModal({ mode: 'create' })}
        >
          {linkedTrips.length === 0 ? (
            <EmptyState
              title="No Trips Assigned Yet"
              subtitle="Assign a guest group with a date and time to schedule this vehicle."
              actionLabel="Assign Guest to Vehicle"
              onAction={() => setTripModal({ mode: 'create' })}
            />
          ) : (
            <View className="gap-2.5">
              {linkedTrips.map((trip) => {
                const groupNames = trip.householdIds
                  .map((hhId) => households.find((h) => h.id === hhId)?.groupName)
                  .filter(Boolean)
                  .join(' + ');
                return (
                  <PickupTripCard
                    key={trip.id}
                    trip={trip}
                    groupNames={groupNames}
                    onDispatchPress={() => setDispatchTrip(trip)}
                    onEdit={() => setTripModal({ mode: 'edit', trip })}
                    onDelete={() => setDeletingTrip(trip)}
                  />
                );
              })}
            </View>
          )}
        </ListSection>

        <View className="flex-row gap-2">
          <AppButton
            label="Edit Vehicle"
            variant="primary"
            size="md"
            fullWidth={false}
            leftIcon={<Pencil color="#FFFFFF" size={14} />}
            onPress={() => setEditing(true)}
            className="flex-1"
          />
          <AppButton
            label="Delete"
            variant="danger"
            size="md"
            fullWidth={false}
            leftIcon={<Trash2 color="#FFFFFF" size={14} />}
            onPress={() => setConfirmDelete(true)}
            className="flex-1"
          />
        </View>
      </ScreenShell>

      <VehicleModal
        visible={editing}
        initialValues={vehicle}
        onClose={() => setEditing(false)}
      />

      <VehicleDeleteModal
        vehicle={confirmDelete ? vehicle : null}
        onClose={() => setConfirmDelete(false)}
        onDeleted={() => router.back()}
      />

      <PickupDispatchModal
        trip={dispatchTrip}
        onClose={() => setDispatchTrip(null)}
      />

      <PickupTripModal
        visible={Boolean(tripModal)}
        initialValues={tripModal?.mode === 'edit' ? tripModal.trip : null}
        preselectedVehicle={vehicle}
        defaultCreator={currentUser?.name || 'Transport Fleet'}
        onClose={() => setTripModal(null)}
      />

      <PickupTripDeleteModal
        trip={deletingTrip}
        onClose={() => setDeletingTrip(null)}
      />
    </>
  );
}
