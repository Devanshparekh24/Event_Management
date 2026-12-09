import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import {
  AppButton,
  ResponsiveGrid,
  ScreenShell,
  SectionCard,
  SegmentedTabs,
} from '@/components/common';
import { PickupTripCard } from '@/components/host/PickupTripCard';
import { RoomCard } from '@/components/host/RoomCard';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';
import {
  usePickupTripsQuery,
  useRoomsQuery,
} from '@/hooks/queries/use-operations-queries';
import { useAppStore } from '@/store/use-app-store';

export default function HostOperationsScreen() {
  const { data: pickupTrips = [] } = usePickupTripsQuery();
  const { data: rooms = [] } = useRoomsQuery();
  const { data: households = [] } = useHouseholdsQuery();
  const roomsPublished = useAppStore((s) => s.roomsPublished);
  const toggleRoomsPublished = useAppStore((s) => s.toggleRoomsPublished);
  const showToast = useAppStore((s) => s.showToast);

  const [subTab, setSubTab] = useState('PICKUP');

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
    <ScreenShell
      badge="Logistics"
      subtitle="AI Auto-Batcher & Room Matrix"
      title="Pickup & Room Operations"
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
                onDispatchPress={() =>
                  router.push({
                    pathname: '/modals/dispatch',
                    params: { tripId: trip.id },
                  })
                }
              />
            );
          })}
        </ResponsiveGrid>
      ) : (
        <View className="gap-2.5">
          <SectionCard className="flex-row items-center justify-between gap-2">
            <View className="flex-1">
              <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
                Guest Room Visibility
              </Text>
              <Text className="text-[10px] text-slate-500 dark:text-slate-400">
                {roomsPublished ? 'Visible to Guests live' : 'Hidden (Draft mode)'}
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
              const hh = households.find((h) => h.id === rm.assignedHouseholdId);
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
  );
}
