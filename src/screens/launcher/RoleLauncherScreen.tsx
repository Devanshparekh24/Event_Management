import { type Href, router } from 'expo-router';
import {
  Briefcase,
  ChevronRight,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck,
} from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Badge,
  HeroBannerCard,
  ListSection,
  ResponsiveContainer,
  ResponsiveGrid,
  SectionCard,
  StatStrip,
  ThemeToggle,
} from '@/components/common';
import { useThemeControl } from '@/context/theme-context';
import { useActiveEvent } from '@/hooks/queries/use-event-queries';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';
import { useRoomsQuery } from '@/hooks/queries/use-operations-queries';
import { useAppStore } from '@/store/use-app-store';
import { getDashboardMetrics } from '@/utils/metrics';

const ROLE_CARDS: {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  route: Href;
  accent: string;
  iconBg: string;
  dark?: boolean;
  Icon: typeof Smartphone;
  iconColor: string;
}[] = [
  {
    id: 'REGISTER',
    title: 'Register / Mobile OTP',
    subtitle: 'Step 1-3 onboarding, mobile OTP verification & role intent',
    badge: 'Onboarding',
    route: '/(auth)/register',
    accent:
      'bg-white dark:bg-slate-900 border-emerald-200/80 dark:border-emerald-800/70',
    iconBg: 'bg-emerald-500/15',
    Icon: Smartphone,
    iconColor: '#10B981',
  },
  {
    id: 'HOST',
    title: 'Host Command Center',
    subtitle: 'Dashboard, sub-events, guests, pickups/rooms, caterer & vendors',
    badge: 'Host',
    route: '/(host)',
    accent: 'bg-navy-900 dark:bg-navy-900 border-navy-800 dark:border-navy-700',
    iconBg: 'bg-white/10',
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
      'bg-white dark:bg-slate-900 border-amber-200/80 dark:border-amber-800/70',
    iconBg: 'bg-amber-500/15',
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
      'bg-white dark:bg-slate-900 border-indigo-200/80 dark:border-indigo-800/70',
    iconBg: 'bg-indigo-500/15',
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
  const metrics = getDashboardMetrics(households, rooms);

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ResponsiveContainer gap={16}>
        <HeroBannerCard
          badge="UtsavOps Platform"
          rightBadge={`${metrics.totalPax} Pax Live`}
          title={activeTemplate.title}
          subtitle={`${activeTemplate.dates} • ${activeTemplate.city}`}
          footer={`Signed in as ${currentUser.name}`}
          icon={<Sparkles color="#FCD34D" size={16} />}
        >
          <StatStrip
            variant="glass"
            className="pt-2 border-t border-white/15"
            items={[
              {
                label: 'Sub-Events',
                value: activeTemplate.subEvents.length,
                tone: 'light',
              },
              {
                label: 'Households',
                value: households.length,
                tone: 'amber',
              },
              {
                label: 'Rooms Ready',
                value: `${metrics.allottedRooms}/${metrics.totalRooms}`,
                tone: 'emerald',
              },
            ]}
          />
        </HeroBannerCard>

        <SectionCard className="gap-2.5">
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
                  className={`rounded-2xl p-4 border gap-2 shadow-sm ${card.accent}`}
                >
                  <View className="flex-row items-center justify-between gap-2">
                    <View className="flex-row items-center gap-2.5 flex-1">
                      <View
                        className={`w-9 h-9 rounded-2xl items-center justify-center ${card.iconBg}`}
                      >
                        <RoleIcon color={card.iconColor} size={18} />
                      </View>
                      <View className="flex-1">
                        <Text
                          className={`text-sm font-extrabold ${
                            card.dark
                              ? 'text-white'
                              : 'text-navy-900 dark:text-white'
                          }`}
                        >
                          {card.title}
                        </Text>
                        <Text
                          className={`text-[10px] font-bold uppercase tracking-wider mt-0.5 ${
                            card.dark
                              ? 'text-amber-300'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {card.badge}
                        </Text>
                      </View>
                    </View>
                    <ChevronRight
                      color={card.dark ? '#FBBF24' : '#94A3B8'}
                      size={18}
                    />
                  </View>
                  <Text
                    className={`text-xs leading-relaxed ${
                      card.dark
                        ? 'text-slate-300'
                        : 'text-slate-600 dark:text-slate-400'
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
