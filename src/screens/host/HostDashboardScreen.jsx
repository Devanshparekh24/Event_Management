import { router } from 'expo-router';
import { BedDouble, IdCard, Plus, Send, Ticket, Users } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { CoordinatorBridgeCard } from '@/components/host/CoordinatorBridgeCard';
import { KpiCard } from '@/components/host/KpiCard';
import { SubEventCard } from '@/components/host/SubEventCard';
import { ChipSelector } from '@/components/ui/ChipSelector';
import { ListSection } from '@/components/ui/ListSection';
import { ResponsiveGrid } from '@/components/ui/ResponsiveGrid';
import { ScreenShell } from '@/components/ui/ScreenShell';
import { SectionCard } from '@/components/ui/SectionCard';
import { EVENT_TEMPLATE_OPTIONS } from '@/constants/categories';
import { useActiveEvent } from '@/hooks/queries/use-event-queries';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';
import { useRoomsQuery } from '@/hooks/queries/use-operations-queries';
import { useVendorsQuery } from '@/hooks/queries/use-vendor-queries';
import { useAppStore } from '@/store/use-app-store';
import { getDashboardMetrics } from '@/utils/metrics';

export default function HostDashboardScreen() {
  const { activeTemplate, eventTemplateKey, switchTemplate } = useActiveEvent();
  const { data: households = [] } = useHouseholdsQuery();
  const { data: rooms = [] } = useRoomsQuery();
  const { data: vendors = [] } = useVendorsQuery();

  const roomsPublished = useAppStore((s) => s.roomsPublished);
  const chiefCoordinatorVendorId = useAppStore((s) => s.chiefCoordinatorVendorId);
  const currentUser = useAppStore((s) => s.currentUser);

  const chiefCoordinator =
    vendors.find((v) => v.id === chiefCoordinatorVendorId) || null;
  const metrics = getDashboardMetrics(households, rooms);
  const totalBudget = activeTemplate.subEvents.reduce(
    (sum, se) =>
      sum +
      (se.serviceBudgets || []).reduce((s, b) => s + (Number(b.amount) || 0), 0),
    0,
  );

  return (
    <ScreenShell
      badge={activeTemplate.label}
      subtitle={activeTemplate.dates}
      title={activeTemplate.title}
      rightSlot={
        <>
          <Pressable
            onPress={() => router.push('/modals/host-event')}
            className="bg-white/15 px-2.5 py-1.5 rounded-xl border border-white/15 flex-row items-center gap-1"
          >
            <Plus color="#FCD34D" size={12} />
            <Text className="text-white font-bold text-[10px]">Host</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/modals/nudge')}
            className="bg-amber-500 px-2.5 py-1.5 rounded-xl flex-row items-center gap-1"
          >
            <Send color="#0F213E" size={12} />
            <Text className="text-navy-950 font-bold text-[10px]">Nudge</Text>
          </Pressable>
        </>
      }
    >
      <SectionCard className="gap-2.5">
        <View className="flex-row items-center justify-between gap-2">
          <Pressable
            onPress={() => router.replace('/')}
            className="bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-700/50 px-2 py-1 rounded-lg"
          >
            <Text className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              ⇄ {currentUser.name}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/modals/host-event')}
            className="bg-amber-100 dark:bg-amber-500/20 px-2 py-1 rounded-lg"
          >
            <Text className="text-[10px] font-extrabold text-navy-900 dark:text-amber-300">
              + Host New Event
            </Text>
          </Pressable>
        </View>

        <ChipSelector
          items={EVENT_TEMPLATE_OPTIONS.map((o) => ({
            value: o.key,
            label: o.shortLabel,
          }))}
          selectedValue={eventTemplateKey}
          onSelect={switchTemplate}
          wrap
        />
      </SectionCard>

      <CoordinatorBridgeCard
        chiefCoordinator={chiefCoordinator}
        totalBudget={totalBudget}
        onAssign={() => router.push('/modals/assign-coordinator')}
        onOpenCoordinatorView={() => router.push('/(vendor)')}
      />

      <ResponsiveGrid phoneColumns={2} tabletColumns={4} gap={10}>
        <KpiCard
          label="Total Confirmed"
          value={metrics.totalPax}
          unit="Pax"
          subtitle={`${metrics.residingPax} Residing • ${metrics.visitingPax} Local`}
          icon={<Users color="#1B365D" size={16} />}
          iconBgClass="bg-navy-50 dark:bg-navy-900/60"
        />
        <KpiCard
          label="Inbound Tickets"
          value={`${metrics.ticketsLinked}/${metrics.residingPax}`}
          unit="100%"
          subtitle={`${metrics.returnPendingGroups} Return Pending`}
          subtitleTone="amber"
          icon={<Ticket color="#059669" size={16} />}
          iconBgClass="bg-emerald-50 dark:bg-emerald-500/20"
        />
        <KpiCard
          label="Verified IDs"
          value={`${metrics.idsVerifiedPax}/${metrics.residingPax}`}
          unit="Pax"
          subtitle={
            metrics.idsPendingPax > 0
              ? `${metrics.idsPendingPax} IDs Pending`
              : 'All Residing IDs Verified'
          }
          subtitleTone={metrics.idsPendingPax > 0 ? 'rose' : 'emerald'}
          icon={<IdCard color="#D97706" size={16} />}
          iconBgClass="bg-amber-50 dark:bg-amber-500/20"
        />
        <KpiCard
          label="Rooms Allotted"
          value={`${metrics.allottedRooms}/${metrics.totalRooms}`}
          unit="Rooms"
          subtitle={roomsPublished ? 'Published to Guests' : 'Draft Mode (Hidden)'}
          subtitleTone={roomsPublished ? 'emerald' : 'amber'}
          icon={<BedDouble color="#4F46E5" size={16} />}
          iconBgClass="bg-indigo-50 dark:bg-indigo-500/20"
        />
      </ResponsiveGrid>

      <ListSection
        title={`Sub-Events (${activeTemplate.subEvents.length})`}
        actionLabel="+ Manage Sub-Events"
        onAction={() => router.push('/(host)/sub-events')}
      >
        <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
          {activeTemplate.subEvents.map((se, index) => (
            <SubEventCard
              key={se.id}
              subEvent={se}
              index={index}
              venueFallback={activeTemplate.venue}
            />
          ))}
        </ResponsiveGrid>
      </ListSection>
    </ScreenShell>
  );
}
