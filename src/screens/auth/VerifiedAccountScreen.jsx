import { router } from 'expo-router';
import { ArrowRight, CheckCircle2, LayoutDashboard, Ticket } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { ScreenShell } from '@/components/ui/ScreenShell';
import { SectionCard } from '@/components/ui/SectionCard';
import { useAppStore } from '@/store/use-app-store';

export default function VerifiedAccountScreen() {
  const regFlow = useAppStore((s) => s.regFlow);

  return (
    <ScreenShell
      badge="UtsavOps Onboarding"
      subtitle="Step 3 of 3"
      title="Account Verified & Ready"
      narrow
      gap={14}
    >
      <View className="bg-navy-900 dark:bg-navy-950 rounded-2xl p-5 items-center gap-2 border border-navy-800">
        <View className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-400 items-center justify-center">
          <CheckCircle2 color="#6EE7B7" size={26} />
        </View>
        <View className="px-3 py-1 rounded-full bg-emerald-500/20">
          <Text className="text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider">
            OTP Confirmed • Active User
          </Text>
        </View>
        <Text className="text-lg font-bold text-white">{regFlow.fullName}</Text>
        <Text className="text-xs text-amber-300">
          {regFlow.countryCode} {regFlow.mobile} • {regFlow.city}
        </Text>
      </View>

      <SectionCard className="gap-2.5">
        <Text className="text-xs font-extrabold uppercase tracking-wider text-navy-900 dark:text-slate-200">
          Choose Next Action
        </Text>

        <Pressable
          onPress={() => router.push('/modals/host-event')}
          className="p-3.5 rounded-xl bg-amber-500 flex-row items-center justify-between"
        >
          <View className="flex-1">
            <Text className="text-xs font-extrabold text-navy-950">
              + Host a New Event Now
            </Text>
            <Text className="text-[10px] font-semibold text-navy-900/80 mt-0.5">
              Create main event, sub-events, budgets & Chief Coordinator
            </Text>
          </View>
          <ArrowRight color="#0F213E" size={16} />
        </Pressable>

        <Pressable
          onPress={() => router.replace('/(host)')}
          className="p-3.5 rounded-xl bg-navy-900 flex-row items-center justify-between"
        >
          <View className="flex-1">
            <Text className="text-xs font-extrabold text-white">
              Open Active Host Command Center
            </Text>
            <Text className="text-[10px] text-slate-300 mt-0.5">
              Manage guests, rooms & catering counts
            </Text>
          </View>
          <LayoutDashboard color="#FBBF24" size={16} />
        </Pressable>

        <Pressable
          onPress={() => router.replace('/(guest)')}
          className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex-row items-center justify-between"
        >
          <View className="flex-1">
            <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
              View My Guest Invitations & Tickets
            </Text>
            <Text className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
              RSVP, upload travel PNRs & scan Aadhaar/Passport
            </Text>
          </View>
          <Ticket color="#1B365D" size={16} />
        </Pressable>
      </SectionCard>
    </ScreenShell>
  );
}
