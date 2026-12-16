import { router } from 'expo-router';
import { CarFront, Plus, Search } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { TouchableRipple } from 'react-native-paper';

import {
  AppInput,
  ChipSelector,
  EmptyState,
  HeroBannerCard,
  ResponsiveGrid,
  ScreenShell,
  StatStrip,
} from '@/components/common';
import { PickupTripModal } from '@/components/host/PickupTripModal';
import { VehicleCard } from '@/components/host/VehicleCard';
import {
  VehicleDeleteModal,
  VehicleModal,
} from '@/components/host/VehicleModal';
import {
  usePickupTripsQuery,
  useVehiclesQuery,
} from '@/hooks/queries/use-operations-queries';
import { useAppStore } from '@/store/use-app-store';
import type { VehicleItem, VehicleStatus } from '@/types/models';

type VehicleFilterStatus = 'ALL' | VehicleStatus;

export default function VehiclesScreen() {
  const { data: vehicles = [] } = useVehiclesQuery();
  const { data: pickupTrips = [] } = usePickupTripsQuery();
  const currentUser = useAppStore((s) => s.currentUser);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<VehicleFilterStatus>('ALL');
  const [vehicleModal, setVehicleModal] = useState<
    null | { mode: 'create' } | { mode: 'edit'; vehicle: VehicleItem }
  >(null);
  const [assignVehicle, setAssignVehicle] = useState<VehicleItem | null>(null);
  const [deletingVehicle, setDeletingVehicle] = useState<VehicleItem | null>(
    null,
  );

  const metrics = useMemo(() => {
    const totalSeats = vehicles.reduce((sum, v) => sum + (v.seats || 0), 0);
    const availableCount = vehicles.filter(
      (v) => v.status === 'AVAILABLE',
    ).length;
    const onTripCount = vehicles.filter((v) => v.status === 'ON_TRIP').length;
    return { totalSeats, availableCount, onTripCount };
  }, [vehicles]);

  const statusFilterItems: {
    value: VehicleFilterStatus;
    label: string;
  }[] = useMemo(
    () => [
      { value: 'ALL', label: `All (${vehicles.length})` },
      { value: 'AVAILABLE', label: `Available (${metrics.availableCount})` },
      { value: 'ON_TRIP', label: `On Trip (${metrics.onTripCount})` },
      {
        value: 'MAINTENANCE',
        label: `Service (${
          vehicles.filter((v) => v.status === 'MAINTENANCE').length
        })`,
      },
    ],
    [vehicles, metrics],
  );

  const filteredVehicles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vehicles.filter((v) => {
      const matchesStatus =
        statusFilter === 'ALL' || v.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.plateNo.toLowerCase().includes(q) ||
        v.driverName.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q)
      );
    });
  }, [vehicles, statusFilter, search]);

  return (
    <>
      <ScreenShell
        showBack
        badge="Fleet Directory"
        subtitle={`${vehicles.length} Vehicles • ${metrics.totalSeats} Seats`}
        title="Event Vehicles & Drivers"
        rightSlot={
          <TouchableRipple
            borderless
            onPress={() => setVehicleModal({ mode: 'create' })}
            rippleColor="rgba(15, 33, 62, 0.16)"
            className="bg-amber-500 px-3 py-1.5 rounded-full overflow-hidden"
          >
            <View className="flex-row items-center gap-1">
              <Plus color="#0F213E" size={12} strokeWidth={2.75} />
              <Text className="text-navy-950 font-extrabold text-[10.5px]">
                Add Vehicle
              </Text>
            </View>
          </TouchableRipple>
        }
      >
        <HeroBannerCard
          badge="Transport Fleet"
          rightBadge={`${metrics.availableCount} Ready`}
          title="Vehicle Inventory & Chauffeur Roster"
          subtitle="Tap any vehicle card to inspect full specs, linked batches, and live availability."
          icon={<CarFront color="#FBBF24" size={18} />}
        >
          <StatStrip
            items={[
              { label: 'Vehicles', value: String(vehicles.length) },
              {
                label: 'Total Seats',
                value: String(metrics.totalSeats),
                tone: 'amber',
              },
              {
                label: 'Available',
                value: String(metrics.availableCount),
                tone: 'emerald',
              },
              { label: 'On Trip', value: String(metrics.onTripCount) },
            ]}
          />
        </HeroBannerCard>

        <AppInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search by vehicle, plate no., or driver..."
          leftIcon={<Search color="#94A3B8" size={14} />}
        />

        <ChipSelector
          items={statusFilterItems}
          selectedValue={statusFilter}
          onSelect={setStatusFilter}
          accentTone="amber"
        />

        {filteredVehicles.length === 0 ? (
          <EmptyState
            title="No Vehicles Match"
            subtitle="Add a new vehicle or clear your status/search filters."
            actionLabel="Add Vehicle"
            onAction={() => setVehicleModal({ mode: 'create' })}
          />
        ) : (
          <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
            {filteredVehicles.map((vehicle) => {
              const linkedTrips = pickupTrips.filter(
                (t) =>
                  t.vehicleId === vehicle.id ||
                  (t.plateNo &&
                    t.plateNo.toUpperCase() ===
                      vehicle.plateNo.toUpperCase()) ||
                  t.vehicle === vehicle.name,
              ).length;

              return (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  tripCount={linkedTrips}
                  onPress={() =>
                    router.push({
                      pathname: '/vehicles/[id]',
                      params: { id: vehicle.id },
                    })
                  }
                  onAssignGuest={() => setAssignVehicle(vehicle)}
                  onEdit={() => setVehicleModal({ mode: 'edit', vehicle })}
                  onDelete={() => setDeletingVehicle(vehicle)}
                />
              );
            })}
          </ResponsiveGrid>
        )}
      </ScreenShell>

      <VehicleModal
        visible={Boolean(vehicleModal)}
        initialValues={
          vehicleModal?.mode === 'edit' ? vehicleModal.vehicle : null
        }
        onClose={() => setVehicleModal(null)}
      />

      <PickupTripModal
        visible={Boolean(assignVehicle)}
        preselectedVehicle={assignVehicle}
        defaultCreator={currentUser?.name || 'Transport Fleet'}
        onClose={() => setAssignVehicle(null)}
      />

      <VehicleDeleteModal
        vehicle={deletingVehicle}
        onClose={() => setDeletingVehicle(null)}
      />
    </>
  );
}
