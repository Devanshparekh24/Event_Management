import { type Href, router } from 'expo-router';
import {
  BedDouble,
  Briefcase,
  CalendarPlus,
  CarFront,
  IdCard,
  Plus,
  Send,
  Ticket,
  Users,
  Utensils,
} from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { ProgressBar } from 'react-native-paper';

import {
  ChipSelector,
  HomeMenuGrid,
  ListSection,
  ResponsiveGrid,
  ScreenShell,
  SectionCard,
} from '@/components/common';
import { CoordinatorBridgeCard } from '@/components/host/CoordinatorBridgeCard';
import { KpiCard } from '@/components/host/KpiCard';
import { SubEventCard } from '@/components/host/SubEventCard';
import { useActiveEvent } from '@/hooks/queries/use-event-queries';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';
import {
  usePickupTripsQuery,
  useRoomsQuery,
} from '@/hooks/queries/use-operations-queries';
import { useVendorsQuery } from '@/hooks/queries/use-vendor-queries';
import { useAppStore } from '@/store/use-app-store';
import { getDashboardMetrics } from '@/utils/metrics';

export default function HostDashboardScreen() {
  const { activeTemplate, eventList, eventTemplateKey, switchTemplate } =
    useActiveEvent();
  const { data: households = [] } = useHouseholdsQuery();
  const { data: rooms = [] } = useRoomsQuery();
  const { data: pickupTrips = [] } = usePickupTripsQuery();
  const { data: vendors = [] } = useVendorsQuery();

  const roomsPublished = useAppStore((s) => s.roomsPublished);
  const chiefCoordinatorVendorId = useAppStore(
    (s) => s.chiefCoordinatorVendorId,
  );
  const currentUser = useAppStore((s) => s.currentUser);

  const chiefCoordinator =
    vendors.find((v) => v.id === chiefCoordinatorVendorId) || null;
  const metrics = getDashboardMetrics(households, rooms);
  const totalBudget = activeTemplate.subEvents.reduce(
    (sum, se) =>
      sum +
      (se.serviceBudgets || []).reduce(
        (s, b) => s + (Number(b.amount) || 0),
        0,
      ),
    0,
  );

  const idReadiness =
    metrics.residingPax > 0 ? metrics.idsVerifiedPax / metrics.residingPax : 1;
  const roomReadiness =
    metrics.totalRooms > 0 ? metrics.allottedRooms / metrics.totalRooms : 0;

  return (
    <ScreenShell
      badge={activeTemplate.label}
      subtitle={activeTemplate.dates}
      title={activeTemplate.title}
      rightSlot={
        <>
          <Pressable
            onPress={() => router.push('/modals/host-event')}
            className="bg-white/10 px-2.5 py-1.5 rounded-xl border border-white/15 flex-row items-center gap-1"
          >
            <Plus color="#FCD34D" size={12} />
            <Text className="text-white font-bold text-[10px]">Host</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/modals/nudge')}
            className="bg-amber-500 px-2.5 py-1.5 rounded-xl flex-row items-center gap-1 shadow-sm"
          >
            <Send color="#0F213E" size={12} />
            <Text className="text-navy-950 font-extrabold text-[10px]">
              Nudge
            </Text>
          </Pressable>
        </>
      }
    >
      <SectionCard className="gap-2.5">
        <View className="flex-row items-center justify-between gap-2">
          <Pressable
            onPress={() => router.replace('/')}
            className="bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-700/50 px-2.5 py-1 rounded-full"
          >
            <Text className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              ⇄ {currentUser.name}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/modals/host-event')}
            className="bg-amber-100 dark:bg-amber-500/20 px-2.5 py-1 rounded-full"
          >
            <Text className="text-[10px] font-extrabold text-navy-900 dark:text-amber-300">
              + Host Events
            </Text>
          </Pressable>
        </View>

        <View className="flex-row items-center justify-between">
          <Text className="text-[10.5px] font-bold text-slate-500 dark:text-slate-400">
            Active Events ({eventList.length})
          </Text>
          <Text className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">
            Tap to switch
          </Text>
        </View>

        <ChipSelector
          items={eventList.map((ev) => ({
            value: ev.key,
            label: `${ev.title} (${ev.subEvents?.length || 0})`,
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
          onPress={() => router.push('/host/guests' as Href)}
        />
        <KpiCard
          label="Inbound Tickets"
          value={`${metrics.ticketsLinked}/${metrics.residingPax}`}
          unit="100%"
          subtitle={`${metrics.returnPendingGroups} Return Pending`}
          subtitleTone="amber"
          icon={<Ticket color="#059669" size={16} />}
          iconBgClass="bg-emerald-50 dark:bg-emerald-500/20"
          onPress={() => router.push('/host/operations' as Href)}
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
          onPress={() => router.push('/host/guests' as Href)}
        />
        <KpiCard
          label="Rooms Allotted"
          value={`${metrics.allottedRooms}/${metrics.totalRooms}`}
          unit="Rooms"
          subtitle={
            roomsPublished ? 'Published to Guests' : 'Draft Mode (Hidden)'
          }
          subtitleTone={roomsPublished ? 'emerald' : 'amber'}
          icon={<BedDouble color="#4F46E5" size={16} />}
          iconBgClass="bg-indigo-50 dark:bg-indigo-500/20"
          onPress={() => router.push('/host/operations' as Href)}
        />
      </ResponsiveGrid>

      <HomeMenuGrid
        title="Manage Event Modules"
        onSelect={(route) => router.push(route as Href)}
        items={[
          {
            key: '/host/sub-events',
            title: 'Sub-Events',
            subtitle: 'Ceremonies, venues & budgets',
            badge: `${activeTemplate.subEvents.length}`,
            badgeTone: 'navy',
            Icon: CalendarPlus,
            iconColor: '#1B365D',
            iconBgClass: 'bg-navy-50 dark:bg-navy-900/60',
          },
          {
            key: '/host/guests',
            title: 'Guests & Groups',
            subtitle: 'Households, solo & friend invites',
            badge: `${households.length}`,
            badgeTone: 'emerald',
            Icon: Users,
            iconColor: '#059669',
            iconBgClass: 'bg-emerald-50 dark:bg-emerald-500/20',
          },
          {
            key: '/host/operations',
            title: 'Pickup & Rooms',
            subtitle: `${pickupTrips.length} trips • ${rooms.length} rooms`,
            badge: `${metrics.allottedRooms}/${metrics.totalRooms}`,
            badgeTone: 'indigo',
            Icon: CarFront,
            iconColor: '#4F46E5',
            iconBgClass: 'bg-indigo-50 dark:bg-indigo-500/20',
          },
          {
            key: '/host/caterer',
            title: 'Caterer Plates',
            subtitle: 'Meal counts & dietary split',
            badge: `${metrics.totalPax} Pax`,
            badgeTone: 'amber',
            Icon: Utensils,
            iconColor: '#D97706',
            iconBgClass: 'bg-amber-50 dark:bg-amber-500/20',
          },
          {
            key: '/host/vendors',
            title: 'Vendors',
            subtitle: 'Services, quotes & payouts',
            badge: `${vendors.length}`,
            badgeTone: 'gold',
            Icon: Briefcase,
            iconColor: '#B45309',
            iconBgClass: 'bg-amber-100/70 dark:bg-amber-500/20',
          },
        ]}
      />

      <SectionCard className="gap-2.5">
        <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
          Hospitality Readiness
        </Text>
        <View className="gap-1">
          <View className="flex-row justify-between">
            <Text className="text-[10.5px] font-semibold text-slate-600 dark:text-slate-300">
              Gov IDs Verified
            </Text>
            <Text className="text-[10.5px] font-extrabold text-emerald-700 dark:text-emerald-400">
              {Math.round(idReadiness * 100)}%
            </Text>
          </View>
          <ProgressBar
            progress={idReadiness}
            color="#10B981"
            style={{ height: 6, borderRadius: 999 }}
          />
        </View>
        <View className="gap-1">
          <View className="flex-row justify-between">
            <Text className="text-[10.5px] font-semibold text-slate-600 dark:text-slate-300">
              Room Matrix Allotted
            </Text>
            <Text className="text-[10.5px] font-extrabold text-amber-600 dark:text-amber-400">
              {Math.round(roomReadiness * 100)}%
            </Text>
          </View>
          <ProgressBar
            progress={roomReadiness}
            color="#D97706"
            style={{ height: 6, borderRadius: 999 }}
          />
        </View>
      </SectionCard>

      <ListSection
        title={`Sub-Events (${activeTemplate.subEvents.length})`}
        actionLabel="+ Manage Sub-Events"
        onAction={() => router.push('/host/sub-events' as Href)}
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
