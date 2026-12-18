import { type Href, router } from 'expo-router';
import {
  Briefcase,
  ChevronRight,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Badge,
  ListSection,
  ResponsiveContainer,
  ResponsiveGrid,
  SectionCard,
} from '@/components/common';
import { useRolesQuery } from '@/hooks/queries/use-auth-queries';
import { getRoleHomeRoute } from '@/screens/auth/auth-shared';
import { API_BASE_URL, getApiErrorMessage } from '@/services/utsav-api';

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
    accent:'bg-white dark:bg-slate-900 border-amber-200/80 dark:border-amber-800/70',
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
    accent:'bg-white dark:bg-slate-900 border-indigo-200/80 dark:border-indigo-800/70',
    iconBg: 'bg-indigo-500/15',
    Icon: Briefcase,
    iconColor: '#6366F1',
  },
];

function RoleLauncherScreen() {
  const {
    data: backendRoles = [],
    isLoading: rolesLoading,
    isError: rolesError,
    error: rolesErrorObj,
    refetch: refetchRoles,
  } = useRolesQuery();

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ResponsiveContainer gap={16}>
        <SectionCard className="gap-2.5">
          <View className="flex-row items-center justify-between gap-2">
            <View className="flex-1">
              <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
                Backend Roles (/roles)
              </Text>
              <Text className="text-[10.5px] text-slate-500 dark:text-slate-400">
                {API_BASE_URL || 'Mock API'}
              </Text>
            </View>
            <Pressable
              onPress={() => refetchRoles()}
              className="flex-row items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800"
            >
              <RefreshCw color="#64748B" size={11} />
              <Text className="text-[10.5px] font-bold text-slate-700 dark:text-slate-200">
                Refresh
              </Text>
            </Pressable>
          </View>

          {rolesLoading ? (
            <Text className="text-xs text-slate-500 dark:text-slate-400">
              Loading roles from server...
            </Text>
          ) : rolesError ? (
            <Text className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              {getApiErrorMessage(rolesErrorObj, 'Could not load /roles')}
            </Text>
          ) : backendRoles.length === 0 ? (
            <Text className="text-xs text-slate-500 dark:text-slate-400">
              No active roles returned.
            </Text>
          ) : (
            <View className="flex-row flex-wrap gap-2">
              {backendRoles.map((r) => (
                <Pressable
                  key={r.roleId}
                  onPress={() => {
                    if (r.roleKind) router.push(getRoleHomeRoute(r.roleKind));
                  }}
                >
                  <Badge label={`${r.roleType} (#${r.roleId})`} tone="navy" />
                </Pressable>
              ))}
            </View>
          )}
        </SectionCard>

        <ListSection title="UtsavOps Platform">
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
export default RoleLauncherScreen;