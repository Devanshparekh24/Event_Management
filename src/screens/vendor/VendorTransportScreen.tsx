import { router } from 'expo-router';
import { CalendarClock, CarFront, Plus } from 'lucide-react-native';
import { useState } from 'react';

import {
  EmptyState,
  HeaderActionPill,
  ResponsiveGrid,
  ScreenShell,
  SegmentedTabs,
} from '@/components/common';
import { PickupDispatchModal } from '@/components/host/PickupDispatchModal';
import { PickupTripCard } from '@/components/host/PickupTripCard';
import {
  PickupTripDeleteModal,
  PickupTripModal,
} from '@/components/host/PickupTripModal';
import { VehicleCard } from '@/components/host/VehicleCard';
import {
  VehicleDeleteModal,
  VehicleModal,
} from '@/components/host/VehicleModal';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';
import {
  usePickupTripsQuery,
  useVehiclesQuery,
} from '@/hooks/queries/use-operations-queries';
import type { PickupTrip, VehicleItem } from '@/types/models';
import { getTripGroupNames, getVehicleTrips } from '@/utils/operations';

export default function VendorTransportScreen() {
  const { data: pickupTrips = [] } = usePickupTripsQuery();
  const { data: vehicles = [] } = useVehiclesQuery();
  const { data: households = [] } = useHouseholdsQuery();

  const [subTab, setSubTab] = useState<'VEHICLES' | 'TRIPS'>('VEHICLES');
  const [selectedTrip, setSelectedTrip] = useState<PickupTrip | null>(null);
  const [tripFormModal, setTripFormModal] = useState<
    | null
    | { mode: 'create'; preselectedVehicle?: VehicleItem }
    | { mode: 'edit'; trip: PickupTrip }
  >(null);
  const [deletingTrip, setDeletingTrip] = useState<PickupTrip | null>(null);
  const [vehicleModal, setVehicleModal] = useState<
    null | { mode: 'create' } | { mode: 'edit'; vehicle: VehicleItem }
  >(null);
  const [deletingVehicle, setDeletingVehicle] = useState<VehicleItem | null>(
    null,
  );

  return (
    <>
      <ScreenShell
        showBack
        badge="Transport Portal"
        subtitle="Fleet & Date-Time Guest Scheduling"
        title="Bikaner Fleet & Travels"
        rightSlot={
          <HeaderActionPill
            label={subTab === 'VEHICLES' ? 'Add Vehicle' : 'Assign Guest'}
            icon={<Plus color="#0F213E" size={12} strokeWidth={2.75} />}
            onPress={() =>
              subTab === 'VEHICLES'
                ? setVehicleModal({ mode: 'create' })
                : setTripFormModal({ mode: 'create' })
            }
          />
        }
      >
        <SegmentedTabs
          value={subTab}
          onChange={setSubTab}
          options={[
            {
              value: 'VEHICLES',
              label: `Vehicles (${vehicles.length})`,
              icon: <CarFront color="#64748B" size={13} />,
            },
            {
              value: 'TRIPS',
              label: `Assigned Trips (${pickupTrips.length})`,
              icon: <CalendarClock color="#64748B" size={13} />,
            },
          ]}
        />

        {subTab === 'VEHICLES' ? (
          vehicles.length === 0 ? (
            <EmptyState
              title="No Vehicles Added Yet"
              subtitle="Add a vehicle first, then assign guests for any particular date and time."
              actionLabel="Add Vehicle"
              onAction={() => setVehicleModal({ mode: 'create' })}
            />
          ) : (
            <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
              {vehicles.map((vehicle) => {
                const tripCount = getVehicleTrips(pickupTrips, vehicle).length;

                return (
                  <VehicleCard
                    key={vehicle.id}
                    vehicle={vehicle}
                    tripCount={tripCount}
                    onPress={() =>
                      router.push({
                        pathname: '/vehicles/[id]',
                        params: { id: vehicle.id },
                      })
                    }
                    onAssignGuest={() =>
                      setTripFormModal({
                        mode: 'create',
                        preselectedVehicle: vehicle,
                      })
                    }
                    onEdit={() => setVehicleModal({ mode: 'edit', vehicle })}
                    onDelete={() => setDeletingVehicle(vehicle)}
                  />
                );
              })}
            </ResponsiveGrid>
          )
        ) : pickupTrips.length === 0 ? (
          <EmptyState
            title="No Scheduled Trips"
            subtitle="Pick a vehicle, date, time, and guest group to create a pickup/drop batch."
            actionLabel="Assign Guest to Vehicle"
            onAction={() => setTripFormModal({ mode: 'create' })}
          />
        ) : (
          <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
            {pickupTrips.map((trip) => (
              <PickupTripCard
                key={trip.id}
                trip={trip}
                groupNames={getTripGroupNames(trip, households)}
                onDispatchPress={() => setSelectedTrip(trip)}
                onEdit={() => setTripFormModal({ mode: 'edit', trip })}
                onDelete={() => setDeletingTrip(trip)}
              />
            ))}
          </ResponsiveGrid>
        )}
      </ScreenShell>

      <PickupDispatchModal
        trip={selectedTrip}
        onClose={() => setSelectedTrip(null)}
      />

      <PickupTripModal
        visible={Boolean(tripFormModal)}
        initialValues={
          tripFormModal?.mode === 'edit' ? tripFormModal.trip : null
        }
        preselectedVehicle={
          tripFormModal?.mode === 'create'
            ? tripFormModal.preselectedVehicle || null
            : null
        }
        defaultCreator="Bikaner Fleet & Travels (Vendor)"
        onClose={() => setTripFormModal(null)}
      />

      <PickupTripDeleteModal
        trip={deletingTrip}
        onClose={() => setDeletingTrip(null)}
      />

      <VehicleModal
        visible={Boolean(vehicleModal)}
        initialValues={
          vehicleModal?.mode === 'edit' ? vehicleModal.vehicle : null
        }
        onClose={() => setVehicleModal(null)}
      />

      <VehicleDeleteModal
        vehicle={deletingVehicle}
        onClose={() => setDeletingVehicle(null)}
      />
    </>
  );
}
