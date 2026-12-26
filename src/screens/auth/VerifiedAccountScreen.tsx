import { type Href, router } from 'expo-router';
import {
  ArrowRight,
  CheckCircle2,
  LayoutDashboard,
  PlusCircle,
  Ticket,
} from 'lucide-react-native';
import { Text, View } from 'react-native';
import { TouchableRipple } from 'react-native-paper';

import { HeroBannerCard } from '@/components/common';
import { ScreenShell } from '@/components/ui/ScreenShell';
import { SectionCard } from '@/components/ui/SectionCard';
import { useThemeControl } from '@/context/theme-context';
import { EVENT_MASTER_ROUTE } from '@/screens/auth/auth-shared';
import { useAppStore } from '@/store/use-app-store';

export default function VerifiedAccountScreen() {
  const regFlow = useAppStore((s) => s.regFlow);
  const { isDark } = useThemeControl();

  return (
    <ScreenShell
      badge="UtsavOps Onboarding"
      subtitle="Step 3 of 3"
      title="Account Verified & Ready"
      narrow
      gap={14}
    >
      <HeroBannerCard
        badge="OTP Confirmed • Active User"
        rightBadge="Verified"
        title={regFlow.fullName}
        subtitle={`${regFlow.countryCode} ${regFlow.mobile} • ${regFlow.city}`}
        icon={<CheckCircle2 color="#6EE7B7" size={18} />}
      >
        <View className="flex-row gap-1.5 pt-1">
          <View className="flex-1 h-1.5 rounded-full bg-emerald-400" />
          <View className="flex-1 h-1.5 rounded-full bg-emerald-400" />
          <View className="flex-1 h-1.5 rounded-full bg-emerald-400" />
        </View>
      </HeroBannerCard>

      <SectionCard title="Choose Next Action" className="gap-2.5">
        <TouchableRipple
          borderless
          onPress={() => router.push('/modals/host-event')}
          rippleColor="rgba(15, 33, 62, 0.14)"
          className="rounded-2xl overflow-hidden bg-amber-500 p-3.5"
        >
          <View className="flex-row items-center justify-between gap-3">
            <View className="w-9 h-9 rounded-xl bg-navy-950/10 items-center justify-center">
              <PlusCircle color="#0F213E" size={18} />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-extrabold text-navy-950">
                Host a New Event Now
              </Text>
              <Text className="text-[11px] font-medium text-navy-900/80 mt-0.5">
                Create main event, sub-events, budgets & Chief Coordinator
              </Text>
            </View>
            <ArrowRight color="#0F213E" size={16} />
          </View>
        </TouchableRipple>

        <TouchableRipple
          borderless
          onPress={() => router.replace(EVENT_MASTER_ROUTE)}
          rippleColor="rgba(255, 255, 255, 0.18)"
          className="rounded-2xl overflow-hidden bg-navy-900 dark:bg-navy-950 p-3.5"
        >
          <View className="flex-row items-center justify-between gap-3">
            <View className="w-9 h-9 rounded-xl bg-white/10 items-center justify-center">
              <LayoutDashboard color="#FBBF24" size={18} />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-extrabold text-white">
                Open Event Master
              </Text>
              <Text className="text-[11px] text-slate-300 mt-0.5">
                View your hosted events, invitations & role workspace
              </Text>
            </View>
            <ArrowRight color="#FBBF24" size={16} />
          </View>
        </TouchableRipple>

        <TouchableRipple
          borderless
          onPress={() => router.replace('/event/guest' as Href)}
          rippleColor={
            isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 33, 62, 0.08)'
          }
          className="rounded-2xl overflow-hidden bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-3.5"
        >
          <View className="flex-row items-center justify-between gap-3">
            <View className="w-9 h-9 rounded-xl bg-navy-50 dark:bg-slate-700 items-center justify-center">
              <Ticket color={isDark ? '#FBBF24' : '#1B365D'} size={18} />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
                View My Guest Invitations & Tickets
              </Text>
              <Text className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                RSVP, upload travel PNRs & scan Aadhaar/Passport
              </Text>
            </View>
            <ArrowRight color={isDark ? '#94A3B8' : '#64748B'} size={16} />
          </View>
        </TouchableRipple>
      </SectionCard>
    </ScreenShell>
  );
}
