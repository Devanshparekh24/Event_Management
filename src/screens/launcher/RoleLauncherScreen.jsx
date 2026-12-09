import { router } from 'expo-router';
import {
  Briefcase,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck,
} from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge } from '@/components/ui/Badge';
import { ListSection } from '@/components/ui/ListSection';
import { ResponsiveContainer } from '@/components/ui/ResponsiveContainer';
import { ResponsiveGrid } from '@/components/ui/ResponsiveGrid';
import { SectionCard } from '@/components/ui/SectionCard';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useThemeControl } from '@/context/theme-context';
import { useActiveEvent } from '@/hooks/queries/use-event-queries';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';
import { useRoomsQuery } from '@/hooks/queries/use-operations-queries';
import { useResponsive } from '@/hooks/use-responsive';
import { useAppStore } from '@/store/use-app-store';
import { getDashboardMetrics } from '@/utils/metrics';

const ROLE_CARDS = [
  {
    id: 'REGISTER',
    title: 'Register / Mobile OTP',
    subtitle: 'Step 1-3 onboarding, mobile OTP verification & role intent',
    badge: 'Onboarding',
    route: '/(auth)/register',
    accent:
      'bg-emerald-500/15 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-800',
    Icon: Smartphone,
    iconColor: '#10B981',
  },
  {
    id: 'HOST',
    title: 'Host Command Center',
    subtitle: 'Dashboard, sub-events, guests, pickups/rooms, caterer & vendors',
    badge: 'Host',
    route: '/(host)',
    accent: 'bg-navy-900 dark:bg-navy-900 border-navy-900 dark:border-navy-700',
    dark: true,
    Icon: ShieldCheck,
    iconColor: '#FBBF24',
  },
  {
    id: 'GUEST',
    title: 'Guest Concierge',
    subtitle: 'Room & cab info, function RSVPs, AI OCR tickets & masked IDs',
    badge: 'Guest',
    route: '/(guest)',
    accent:
      'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-800',
    Icon: UserCheck,
    iconColor: '#D97706',
  },
  {
    id: 'VENDOR',
    title: 'Vendor & Chief Coordinator',
    subtitle: 'Coordinator bridge, transport, hotel, caterer, decor/AV & profile',
    badge: 'Vendor/Coord',
    route: '/(vendor)',
    accent:
      'bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-800',
    Icon: Briefcase,
    iconColor: '#6366F1',
  },
];

export default function RoleLauncherScreen() {
  const { activeTemplate } = useActiveEvent();
  const { data: households = [] } = useHouseholdsQuery();
  const { data: rooms = [] } = useRoomsQuery();
  const currentUser = useAppStore((s) => s.currentUser);
  const { isDark } = useThemeControl();
  const { isWide } = useResponsive();
  const metrics = getDashboardMetrics(households, rooms);

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ResponsiveContainer gap={16}>
        <View className={`bg-navy-950 rounded-3xl ${isWide ? 'p-6' : 'p-5'} gap-2`}>
          <View className="flex-row items-center justify-between gap-2">
            <View className="px-2.5 py-1 rounded-full bg-amber-500/20 flex-row items-center gap-1">
              <Sparkles color="#FCD34D" size={12} />
              <Text className="text-amber-300 text-[10px] font-extrabold uppercase tracking-wider">
                UtsavOps Platform
              </Text>
            </View>
            <Text className="text-[11px] font-semibold text-emerald-300">
              {metrics.totalPax} Pax Synced
            </Text>
          </View>
          <Text className={`${isWide ? 'text-2xl' : 'text-xl'} font-extrabold text-white mt-1`}>
            {activeTemplate.title}
          </Text>
          <Text className="text-xs text-slate-300">
            {activeTemplate.dates} • {activeTemplate.city}
          </Text>
          <Text className="text-[11px] text-amber-200 mt-1">
            Signed in as {currentUser.name}
          </Text>
        </View>

        <SectionCard className="gap-2">
          <View className="flex-row items-center justify-between">
            <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
              Appearance & Theme
            </Text>
            <Badge label={isDark ? 'Dark Mode' : 'Light Mode'} tone="navy" />
          </View>
          <ThemeToggle variant="segmented" />
        </SectionCard>

        <ListSection title="Live Role Perspective Switcher">
          <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={12}>
            {ROLE_CARDS.map((card) => {
              const RoleIcon = card.Icon;
              return (
                <Pressable
                  key={card.id}
                  onPress={() => router.push(card.route)}
                  className={`rounded-2xl p-4 border gap-1.5 ${card.accent}`}
                >
                  <View className="flex-row items-center justify-between gap-2">
                    <View className="flex-row items-center gap-2 flex-1">
                      <RoleIcon color={card.iconColor} size={18} />
                      <Text
                        className={`text-sm font-extrabold flex-1 ${
                          card.dark
                            ? 'text-white'
                            : 'text-navy-900 dark:text-white'
                        }`}
                      >
                        {card.title}
                      </Text>
                    </View>
                    <View
                      className={`px-2 py-0.5 rounded-lg ${
                        card.dark
                          ? 'bg-amber-500'
                          : 'bg-white dark:bg-slate-900'
                      }`}
                    >
                      <Text
                        className={`text-[10px] font-extrabold ${
                          card.dark
                            ? 'text-navy-950'
                            : 'text-navy-900 dark:text-slate-100'
                        }`}
                      >
                        {card.badge}
                      </Text>
                    </View>
                  </View>
                  <Text
                    className={`text-xs ${
                      card.dark
                        ? 'text-slate-300'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {card.subtitle}
                  </Text>
                </Pressable>
              );
            })}
          </ResponsiveGrid>
        </ListSection>
      </ResponsiveContainer>
    </SafeAreaView>
  );
}
