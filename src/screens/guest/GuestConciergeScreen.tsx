import { type Href, router } from 'expo-router';
import { CalendarCheck, FileCheck2 } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { HomeMenuGrid } from '@/components/common';
import { ConciergeCard } from '@/components/guest/ConciergeCard';
import { Badge } from '@/components/ui/Badge';
import { ChipSelector } from '@/components/ui/ChipSelector';
import { ResponsiveGrid } from '@/components/ui/ResponsiveGrid';
import { ScreenShell } from '@/components/ui/ScreenShell';
import { SectionCard } from '@/components/ui/SectionCard';
import { useActiveEvent } from '@/hooks/queries/use-event-queries';
import { useActiveHousehold } from '@/hooks/queries/use-guest-queries';
import {
  usePickupTripsQuery,
  useRoomsQuery,
} from '@/hooks/queries/use-operations-queries';
import { useVendorsQuery } from '@/hooks/queries/use-vendor-queries';
import { useAppStore } from '@/store/use-app-store';

export default function GuestConciergeScreen() {
  const { activeTemplate } = useActiveEvent();
  const { households, activeHousehold } = useActiveHousehold();
  const { data: rooms = [] } = useRoomsQuery();
  const { data: pickupTrips = [] } = usePickupTripsQuery();
  const { data: vendors = [] } = useVendorsQuery();

  const setSelectedHouseholdId = useAppStore((s) => s.setSelectedHouseholdId);
  const roomsPublished = useAppStore((s) => s.roomsPublished);
  const chiefCoordinatorVendorId = useAppStore(
    (s) => s.chiefCoordinatorVendorId,
  );

  const chiefCoordinator =
    vendors.find((v) => v.id === chiefCoordinatorVendorId) || null;
  const assignedRooms = rooms.filter(
    (r) => r.assignedHouseholdId === activeHousehold.id,
  );
  const assignedTrip = pickupTrips.find((t) =>
    t.householdIds.includes(activeHousehold.id),
  );

  const roomLabel =
    activeHousehold.stayType !== 'RESIDING'
      ? 'Local Stay'
      : roomsPublished && assignedRooms.length
        ? assignedRooms.map((r) => `Room ${r.roomNo}`).join(', ')
        : 'Tentative (Draft)';

  const pickupLabel =
    assignedTrip && assignedTrip.dispatched
      ? assignedTrip.plateNo
      : assignedTrip
        ? 'Batch Scheduled'
        : 'Self';

  return (
    <ScreenShell
      badge="Guest Concierge"
      subtitle={activeTemplate.label}
      title={activeTemplate.title || 'Guest Concierge'}
      showRoleSwitcher
    >
      <ChipSelector
        items={households.map((hh) => ({
          value: hh.id,
          label: `${hh.groupName} (${hh.paxCount})`,
        }))}
        selectedValue={activeHousehold.id}
        onSelect={setSelectedHouseholdId}
      />

      <ConciergeCard
        household={activeHousehold}
        city={activeTemplate.city}
        roomLabel={roomLabel}
        pickupLabel={pickupLabel}
        chiefCoordinator={chiefCoordinator}
      />

      <HomeMenuGrid
        title="Guest Actions"
        onSelect={(route) => router.push(route as Href)}
        phoneColumns={2}
        tabletColumns={2}
        items={[
          {
            key: '/guest/rsvp',
            title: 'RSVP & Stay',
            subtitle: 'Function attendance & stay mode',
            badge: activeHousehold.stayType,
            badgeTone:
              activeHousehold.stayType === 'RESIDING' ? 'emerald' : 'amber',
            Icon: CalendarCheck,
            iconColor: '#059669',
            iconBgClass: 'bg-emerald-50 dark:bg-emerald-500/20',
          },
          {
            key: '/guest/documents',
            title: 'Tickets & IDs',
            subtitle: 'Upload PNRs, members & Gov IDs',
            badge: activeHousehold.idStatus,
            badgeTone:
              activeHousehold.idStatus === 'VERIFIED' ? 'emerald' : 'rose',
            Icon: FileCheck2,
            iconColor: '#D97706',
            iconBgClass: 'bg-amber-50 dark:bg-amber-500/20',
          },
        ]}
      />

      {assignedTrip && assignedTrip.dispatched ? (
        <View className="bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-700/50 rounded-2xl p-3.5 gap-1">
          <Text className="text-[10px] font-extrabold uppercase text-emerald-800 dark:text-emerald-300">
            Chauffeur Assigned ({assignedTrip.hub})
          </Text>
          <Text className="text-xs font-extrabold text-slate-900 dark:text-white">
            {assignedTrip.driverName} • {assignedTrip.vehicle}
          </Text>
          <Text className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
            Vehicle: {assignedTrip.plateNo} • Mobile: {assignedTrip.driverPhone}
          </Text>
        </View>
      ) : null}

      <SectionCard className="gap-2">
        <Text className="text-xs font-extrabold uppercase tracking-wider text-navy-900 dark:text-slate-200">
          Your Invited Functions
        </Text>
        <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
          {activeTemplate.subEvents.map((se) => {
            const going = Boolean(activeHousehold.subEventRsvps[se.id]);
            return (
              <View
                key={se.id}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 flex-row items-center justify-between gap-2"
              >
                <View className="flex-1">
                  <Text className="text-xs font-bold text-slate-900 dark:text-white">
                    {se.name}
                  </Text>
                  <Text className="text-[10px] text-slate-500 dark:text-slate-400">
                    {se.date} • {se.time} •{' '}
                    {se.venueArea || activeTemplate.venue}
                  </Text>
                  <Text className="text-[10px] text-navy-900 dark:text-amber-300 font-semibold mt-0.5">
                    Dress: {se.dress}
                  </Text>
                </View>
                <Badge
                  label={going ? 'Going ✓' : 'No'}
                  tone={going ? 'emerald' : 'neutral'}
                  className="rounded-full"
                />
              </View>
            );
          })}
        </ResponsiveGrid>
      </SectionCard>
    </ScreenShell>
  );
}
