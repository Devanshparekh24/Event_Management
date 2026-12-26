import { type Href, router } from 'expo-router';
import { Building2, Car, Sparkles, Utensils } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import {
  AppButton,
  HeroBannerCard,
  HomeMenuGrid,
  ResponsiveGrid,
  ScreenShell,
  SectionCard,
  StatStrip,
} from '@/components/common';
import { useActiveEvent } from '@/hooks/queries/use-event-queries';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';
import {
  usePickupTripsQuery,
  useRoomsQuery,
  useVehiclesQuery,
} from '@/hooks/queries/use-operations-queries';
import {
  useToggleVendorTaskMutation,
  useVendorsQuery,
} from '@/hooks/queries/use-vendor-queries';
import { useAppStore } from '@/store/use-app-store';
import { getDashboardMetrics } from '@/utils/metrics';

export default function ChiefCoordinatorScreen() {
  const { activeTemplate } = useActiveEvent();
  const { data: vendors = [] } = useVendorsQuery();
  const { data: households = [] } = useHouseholdsQuery();
  const { data: rooms = [] } = useRoomsQuery();
  const { data: vehicles = [] } = useVehiclesQuery();
  const { data: pickupTrips = [] } = usePickupTripsQuery();
  const toggleVendorMutation = useToggleVendorTaskMutation();
  const chiefCoordinatorVendorId = useAppStore(
    (s) => s.chiefCoordinatorVendorId,
  );

  const coord =
    vendors.find((v) => v.id === chiefCoordinatorVendorId) || vendors[5];
  const metrics = getDashboardMetrics(households, rooms);
  const doneCount = vendors.filter((v) => v.done).length;

  return (
    <ScreenShell
      badge="Chief Coordinator"
      subtitle="PII Masked"
      title={activeTemplate.title}
      showRoleSwitcher
    >
      <HeroBannerCard
        badge="Appointed Chief Coordinator"
        rightBadge="Bridge Active ✓"
        title={coord.name}
        subtitle={`Lead: ${coord.contact} (${coord.phone}) • Bridging Host ↔ ${metrics.totalPax} Guests ↔ ${vendors.length} Vendors`}
      >
        <StatStrip
          variant="glass"
          className="pt-2 border-t border-white/15"
          items={[
            {
              label: 'Ticket Gaps',
              value: metrics.returnPendingGroups,
              tone: 'amber',
            },
            { label: 'Pending IDs', value: metrics.idsPendingPax, tone: 'rose' },
            {
              label: 'Vendors Ready',
              value: `${doneCount}/${vendors.length}`,
              tone: 'emerald',
            },
          ]}
        />
      </HeroBannerCard>

      <HomeMenuGrid
        title="Department Portals"
        onSelect={(route) => router.push(route as Href)}
        phoneColumns={2}
        tabletColumns={4}
        items={[
          {
            key: '/event/vendor-transport',
            title: 'Transport Fleet',
            subtitle: `${vehicles.length} vehicles • ${pickupTrips.length} trips`,
            badge: `${pickupTrips.length}`,
            badgeTone: 'navy',
            Icon: Car,
            iconColor: '#1B365D',
            iconBgClass: 'bg-navy-50 dark:bg-navy-900/60',
          },
          {
            key: '/event/vendor-hotel',
            title: 'Hotel Desk',
            subtitle: 'Express check-in & verified IDs',
            badge: `${metrics.allottedRooms}`,
            badgeTone: 'indigo',
            Icon: Building2,
            iconColor: '#4F46E5',
            iconBgClass: 'bg-indigo-50 dark:bg-indigo-500/20',
          },
          {
            key: '/event/vendor-caterer',
            title: 'Caterer Portal',
            subtitle: 'Live plates & dietary split',
            badge: `${metrics.totalPax} Pax`,
            badgeTone: 'amber',
            Icon: Utensils,
            iconColor: '#D97706',
            iconBgClass: 'bg-amber-50 dark:bg-amber-500/20',
          },
          {
            key: '/event/vendor-production',
            title: 'Decor & AV',
            subtitle: 'Milestones & photo proof',
            badge: `${doneCount}/${vendors.length}`,
            badgeTone: 'emerald',
            Icon: Sparkles,
            iconColor: '#059669',
            iconBgClass: 'bg-emerald-50 dark:bg-emerald-500/20',
          },
        ]}
      />

      <SectionCard className="gap-2">
        <View className="flex-row items-center justify-between gap-2">
          <Text className="text-xs font-extrabold text-navy-900 dark:text-white flex-1">
            1. Bridge: Host ↔ Guests Follow-Up
          </Text>
          <AppButton
            label="Send Guest Nudge"
            onPress={() => router.push('/modals/nudge')}
            variant="accent"
            size="sm"
            fullWidth={false}
          />
        </View>
        <Text className="text-[11px] text-slate-600 dark:text-slate-300">
          Coordinate pending return tickets ({metrics.returnPendingGroups}{' '}
          groups) and missing IDs ({metrics.idsPendingPax} pax). Raw Aadhaar
          digits stay encrypted.
        </Text>
      </SectionCard>

      <SectionCard className="gap-2">
        <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
          2. Bridge: Host ↔ Service Providers
        </Text>
        <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={8}>
          {vendors.map((v) => (
            <View
              key={v.id}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 flex-row items-center justify-between gap-2"
            >
              <View className="flex-1">
                <Text className="text-[9px] font-bold uppercase text-amber-700 dark:text-amber-400">
                  {v.category}
                </Text>
                <Text className="text-xs font-bold text-slate-900 dark:text-white">
                  {v.name}
                </Text>
                <Text
                  className="text-[10px] text-slate-500 dark:text-slate-400"
                  numberOfLines={1}
                >
                  {v.task} ({v.due})
                </Text>
              </View>
              <Pressable
                onPress={() => toggleVendorMutation.mutate(v.id)}
                className={`px-2.5 py-1 rounded-lg ${
                  v.done
                    ? 'bg-emerald-100 dark:bg-emerald-500/20'
                    : 'bg-amber-100 dark:bg-amber-500/20'
                }`}
              >
                <Text
                  className={`text-[9.5px] font-bold ${
                    v.done
                      ? 'text-emerald-800 dark:text-emerald-300'
                      : 'text-amber-900 dark:text-amber-300'
                  }`}
                >
                  {v.done ? 'Verified ✓' : 'Verify Setup'}
                </Text>
              </Pressable>
            </View>
          ))}
        </ResponsiveGrid>
      </SectionCard>
    </ScreenShell>
  );
}
