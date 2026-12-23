import { type Href, router } from 'expo-router';
import {
  BedDouble,
  Briefcase,
  CalendarPlus,
  CarFront,
  ChevronRight,
  IdCard,
  Plus,
  Send,
  Ticket,
  Users,
  Utensils,
} from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import {
  AppButton,
  Badge,
  ChipSelector,
  EmptyState,
  HomeMenuGrid,
  ListSection,
  ResponsiveGrid,
  ScreenShell,
  SectionCard,
} from '@/components/common';
import { CoordinatorBridgeCard } from '@/components/host/CoordinatorBridgeCard';
import { KpiCard } from '@/components/host/KpiCard';
import { SubEventCard } from '@/components/host/SubEventCard';
import {
  useActiveEvent,
  useInvitedEventsQuery,
} from '@/hooks/queries/use-event-queries';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';
import {
  usePickupTripsQuery,
  useRoomsQuery,
} from '@/hooks/queries/use-operations-queries';
import { useVendorsQuery } from '@/hooks/queries/use-vendor-queries';
import { useScreenAccess } from '@/hooks/use-screen-access';
import { useAppStore } from '@/store/use-app-store';
import { getDashboardMetrics } from '@/utils/metrics';

export default function HostDashboardScreen() {
  const { activeTemplate, eventList, eventTemplateKey, switchTemplate } =
    useActiveEvent();
  const userId = useAppStore((s) => s.userId);
  const mobile = useAppStore((s) => s.mobile);
  const currentUser = useAppStore((s) => s.currentUser);
  const roomsPublished = useAppStore((s) => s.roomsPublished);
  const chiefCoordinatorVendorId = useAppStore(
    (s) => s.chiefCoordinatorVendorId,
  );
  const hostAccess = useScreenAccess('HOST_DASHBOARD');
  const subEventsAccess = useScreenAccess('SUB_EVENTS');
  const guestsAccess = useScreenAccess('GUESTS');
  const operationsAccess = useScreenAccess('OPERATIONS');
  const catererAccess = useScreenAccess('CATERER');
  const vendorsAccess = useScreenAccess('VENDORS');

  const { data: invitedEvents = [], isLoading: invitedLoading } =
    useInvitedEventsQuery(Boolean(userId || mobile));
  const { data: households = [] } = useHouseholdsQuery();
  const { data: rooms = [] } = useRoomsQuery();
  const { data: pickupTrips = [] } = usePickupTripsQuery();
  const { data: vendors = [] } = useVendorsQuery();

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

  return (
    <ScreenShell
      badge={`${hostAccess.role} • ${activeTemplate.label || 'Event'}`}
      subtitle={activeTemplate.dates}
      title={activeTemplate.title || 'UtsavOps Home'}
      showRoleSwitcher
      rightSlot={
        <>
          {hostAccess.isAdd ? (
            <Pressable
              onPress={() => router.push('/modals/host-event')}
              className="bg-white/10 px-2.5 py-1.5 rounded-xl border border-white/15 flex-row items-center gap-1"
            >
              <Plus color="#FCD34D" size={12} />
              <Text className="text-white font-bold text-[10px]">Create</Text>
            </Pressable>
          ) : null}
          {eventList.length > 0 && hostAccess.isSpecial ? (
            <Pressable
              onPress={() => router.push('/modals/nudge')}
              className="bg-amber-500 px-2.5 py-1.5 rounded-xl flex-row items-center gap-1 shadow-sm"
            >
              <Send color="#0F213E" size={12} />
              <Text className="text-navy-950 font-extrabold text-[10px]">
                Nudge
              </Text>
            </Pressable>
          ) : null}
        </>
      }
    >
      <SectionCard className="gap-3">
        <View className="flex-row items-center justify-between gap-2">
          <Pressable
            onPress={() => router.push('/(host)/settings')}
            className="bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-700/50 px-2.5 py-1 rounded-full"
          >
            <Text className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              {currentUser.name || mobile || 'Account'} • ID #{userId ?? '-'}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/modals/host-event')}
            className="bg-amber-100 dark:bg-amber-500/20 px-2.5 py-1 rounded-full"
          >
            <Text className="text-[10px] font-extrabold text-navy-900 dark:text-amber-300">
              + Create Event
            </Text>
          </Pressable>
        </View>

        <View className="flex-row items-center justify-between">
          <Text className="text-[10.5px] font-bold text-slate-500 dark:text-slate-400">
            Hosted Events ({eventList.length})
          </Text>
          {eventList.length > 0 ? (
            <Text className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">
              Tap to switch
            </Text>
          ) : null}
        </View>

        {eventList.length > 0 ? (
          <ChipSelector
            items={eventList.map((ev) => ({
              value: ev.key,
              label: `${ev.title} (${ev.subEvents?.length || 0})`,
            }))}
            selectedValue={eventTemplateKey}
            onSelect={switchTemplate}
            wrap
          />
        ) : (
          <View className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 gap-2.5">
            <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
              Ready to host a celebration?
            </Text>
            <Text className="text-[11px] leading-4 text-slate-500 dark:text-slate-400">
              Create your own event to manage sub-events, guest lists, room
              allotments, pickups, and vendors.
            </Text>
            <AppButton
              label="Create New Event"
              variant="accent"
              size="md"
              leftIcon={<CalendarPlus color="#0F213E" size={15} />}
              onPress={() => router.push('/modals/host-event')}
            />
          </View>
        )}
      </SectionCard>

      <ListSection
        title={`Events You're Invited To (${invitedEvents.length})`}
        actionLabel="Guest Portal"
        onAction={() => router.push('/(guest)')}
      >
        {invitedLoading ? (
          <SectionCard>
            <Text className="text-xs text-slate-500 dark:text-slate-400">
              Checking your invitations...
            </Text>
          </SectionCard>
        ) : invitedEvents.length === 0 ? (
          <EmptyState
            title="No Event Invitations Yet"
            subtitle={
              mobile
                ? `Events where ${mobile} is added as a guest will appear here.`
                : 'Events where your mobile number is invited will appear here.'
            }
            actionLabel="Open Guest Portal"
            onAction={() => router.push('/(guest)')}
          />
        ) : (
          <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
            {invitedEvents.map((inv) => {
              const rsvpUpper = inv.rsvpStatus.toUpperCase();
              const tone =
                rsvpUpper === 'CONFIRMED'
                  ? 'emerald'
                  : rsvpUpper === 'DECLINED'
                    ? 'rose'
                    : 'amber';
              return (
                <Pressable
                  key={inv.id}
                  onPress={() => router.push('/(guest)')}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-3.5 border border-slate-200/80 dark:border-slate-800 gap-2"
                >
                  <View className="flex-row items-center justify-between gap-2">
                    <Text
                      className="text-xs font-extrabold text-navy-900 dark:text-white flex-1"
                      numberOfLines={1}
                    >
                      {inv.eventName}
                    </Text>
                    <Badge label={rsvpUpper} tone={tone} />
                  </View>
                  <Text className="text-[11px] text-slate-500 dark:text-slate-400">
                    {[inv.subEventName, inv.date, inv.city || inv.venue]
                      .filter(Boolean)
                      .join(' • ') || 'Tap to view RSVP, room & travel info'}
                  </Text>
                  <View className="flex-row items-center justify-between pt-1">
                    <Text className="text-[10.5px] font-bold text-amber-700 dark:text-amber-300">
                      {inv.hostName ? `Host: ${inv.hostName}` : 'Invited Guest'}
                    </Text>
                    <View className="flex-row items-center gap-0.5">
                      <Text className="text-[10.5px] font-extrabold text-navy-900 dark:text-white">
                        Open Invite
                      </Text>
                      <ChevronRight color="#94A3B8" size={14} />
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </ResponsiveGrid>
        )}
      </ListSection>

      {eventList.length > 0 ? (
        <>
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
                roomsPublished
                  ? 'Published to Guests'
                  : 'Draft Mode (Hidden)'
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
              subEventsAccess.isView
                ? {
                    key: '/host/sub-events',
                    title: 'Sub-Events',
                    subtitle: 'Ceremonies, venues & budgets',
                    badge: `${activeTemplate.subEvents.length}`,
                    badgeTone: 'navy' as const,
                    Icon: CalendarPlus,
                    iconColor: '#1B365D',
                    iconBgClass: 'bg-navy-50 dark:bg-navy-900/60',
                  }
                : null,
              guestsAccess.isView
                ? {
                    key: '/host/guests',
                    title: 'Guests & Groups',
                    subtitle: 'Households, solo & friend invites',
                    badge: `${households.length}`,
                    badgeTone: 'emerald' as const,
                    Icon: Users,
                    iconColor: '#059669',
                    iconBgClass: 'bg-emerald-50 dark:bg-emerald-500/20',
                  }
                : null,
              operationsAccess.isView
                ? {
                    key: '/host/operations',
                    title: 'Pickup & Rooms',
                    subtitle: `${pickupTrips.length} trips • ${rooms.length} rooms`,
                    badge: `${metrics.allottedRooms}/${metrics.totalRooms}`,
                    badgeTone: 'indigo' as const,
                    Icon: CarFront,
                    iconColor: '#4F46E5',
                    iconBgClass: 'bg-indigo-50 dark:bg-indigo-500/20',
                  }
                : null,
              catererAccess.isView
                ? {
                    key: '/host/caterer',
                    title: 'Caterer Plates',
                    subtitle: 'Meal counts & dietary split',
                    badge: `${metrics.totalPax} Pax`,
                    badgeTone: 'amber' as const,
                    Icon: Utensils,
                    iconColor: '#D97706',
                    iconBgClass: 'bg-amber-50 dark:bg-amber-500/20',
                  }
                : null,
              vendorsAccess.isView
                ? {
                    key: '/host/vendors',
                    title: 'Vendors',
                    subtitle: 'Services, quotes & payouts',
                    badge: `${vendors.length}`,
                    badgeTone: 'gold' as const,
                    Icon: Briefcase,
                    iconColor: '#B45309',
                    iconBgClass: 'bg-amber-100/70 dark:bg-amber-500/20',
                  }
                : null,
            ].filter((item): item is NonNullable<typeof item> => item !== null)}
          />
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
        </>
      ) : null}
    </ScreenShell>
  );
}
