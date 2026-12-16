import { router } from 'expo-router';
import { CarFront, ChevronRight, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { TouchableRipple } from 'react-native-paper';

import {
  AppButton,
  ResponsiveGrid,
  ScreenShell,
  SectionCard,
  SegmentedTabs,
} from '@/components/common';
import { PickupDispatchModal } from '@/components/host/PickupDispatchModal';
import { PickupTripCard } from '@/components/host/PickupTripCard';
import {
  PickupTripDeleteModal,
  PickupTripModal,
} from '@/components/host/PickupTripModal';
import { RoomCard } from '@/components/host/RoomCard';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';
import {
  usePickupTripsQuery,
  useRoomsQuery,
  useVehiclesQuery,
} from '@/hooks/queries/use-operations-queries';
import { useAppStore } from '@/store/use-app-store';
import type { PickupTrip } from '@/types/models';

export default function HostOperationsScreen() {
  const { data: pickupTrips = [] } = usePickupTripsQuery();
  const { data: vehicles = [] } = useVehiclesQuery();
  const { data: rooms = [] } = useRoomsQuery();
  const { data: households = [] } = useHouseholdsQuery();
  const roomsPublished = useAppStore((s) => s.roomsPublished);
  const toggleRoomsPublished = useAppStore((s) => s.toggleRoomsPublished);
  const currentUser = useAppStore((s) => s.currentUser);
  const showToast = useAppStore((s) => s.showToast);

  const [subTab, setSubTab] = useState<'PICKUP' | 'ROOMS'>('PICKUP');
  const [selectedTrip, setSelectedTrip] = useState<PickupTrip | null>(null);
  const [tripFormModal, setTripFormModal] = useState<
    null | { mode: 'create' } | { mode: 'edit'; trip: PickupTrip }
  >(null);
  const [deletingTrip, setDeletingTrip] = useState<PickupTrip | null>(null);

  const handleTogglePublish = () => {
    const next = !roomsPublished;
    toggleRoomsPublished();
    showToast(
      next
        ? 'Room allotments published live to all Guest apps!'
        : 'Room allotments set back to Tentative draft',
    );
  };

  return (
    <>
      <ScreenShell
        showBack
        badge="Logistics"
        subtitle="AI Auto-Batcher & Room Matrix"
        title="Pickup & Room Operations"
        rightSlot={
          subTab === 'PICKUP' ? (
            <TouchableRipple
              borderless
              onPress={() => setTripFormModal({ mode: 'create' })}
              rippleColor="rgba(15, 33, 62, 0.16)"
              className="bg-amber-500 px-3 py-1.5 rounded-full overflow-hidden"
            >
              <View className="flex-row items-center gap-1">
                <Plus color="#0F213E" size={12} strokeWidth={2.75} />
                <Text className="text-navy-950 font-extrabold text-[10.5px]">
                  Add Trip
                </Text>
              </View>
            </TouchableRipple>
          ) : null
        }
      >
        <SegmentedTabs
          value={subTab}
          onChange={setSubTab}
          options={[
            { value: 'PICKUP', label: 'Pickup & Drop' },
            { value: 'ROOMS', label: 'Room Matrix' },
          ]}
        />

        {subTab === 'PICKUP' ? (
          <View className="gap-2.5">
            <TouchableRipple
              borderless
              onPress={() => router.push('/vehicles')}
              rippleColor="rgba(27, 54, 93, 0.1)"
              className="rounded-2xl overflow-hidden bg-white dark:bg-slate-900/95 border border-slate-200/75 dark:border-slate-800 p-3.5"
            >
              <View className="flex-row items-center justify-between gap-3">
                <View className="w-10 h-10 rounded-2xl bg-navy-900 dark:bg-navy-800 items-center justify-center">
                  <CarFront color="#FBBF24" size={18} />
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
                    Event Vehicle Fleet ({vehicles.length})
                  </Text>
                  <Text className="text-[11px] text-slate-500 dark:text-slate-400">
                    {vehicles.filter((v) => v.status === 'AVAILABLE').length}{' '}
                    available • Tap to view specs, drivers & add vehicles
                  </Text>
                </View>
                <ChevronRight color="#94A3B8" size={16} />
              </View>
            </TouchableRipple>

            <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
              {pickupTrips.map((trip) => {
                const groupNames = trip.householdIds
                  .map((id) => households.find((h) => h.id === id)?.groupName)
                  .filter(Boolean)
                  .join(' + ');
                return (
                  <PickupTripCard
                    key={trip.id}
                    trip={trip}
                    groupNames={groupNames}
                    onDispatchPress={() => setSelectedTrip(trip)}
                    onEdit={() => setTripFormModal({ mode: 'edit', trip })}
                    onDelete={() => setDeletingTrip(trip)}
                  />
                );
              })}
            </ResponsiveGrid>
          </View>
        ) : (
          <View className="gap-2.5">
            <SectionCard className="flex-row items-center justify-between gap-2">
              <View className="flex-1">
                <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
                  Guest Room Visibility
                </Text>
                <Text className="text-[10px] text-slate-500 dark:text-slate-400">
                  {roomsPublished
                    ? 'Visible to Guests live'
                    : 'Hidden (Draft mode)'}
                </Text>
              </View>
              <AppButton
                label={roomsPublished ? 'Published ✓' : 'Publish Allotments'}
                onPress={handleTogglePublish}
                variant={roomsPublished ? 'success' : 'primary'}
                size="md"
                fullWidth={false}
              />
            </SectionCard>

            <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
              {rooms.map((rm) => {
                const hh = households.find(
                  (h) => h.id === rm.assignedHouseholdId,
                );
                return (
                  <RoomCard
                    key={rm.id}
                    room={rm}
                    household={hh}
                    onAssignPress={() =>
                      router.push({
                        pathname: '/modals/room-assign',
                        params: { roomId: rm.id },
                      })
                    }
                  />
                );
              })}
            </ResponsiveGrid>
          </View>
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
        defaultCreator={currentUser?.name || 'Host'}
        onClose={() => setTripFormModal(null)}
      />

      <PickupTripDeleteModal
        trip={deletingTrip}
        onClose={() => setDeletingTrip(null)}
      />
    </>
  );
}
