import { router } from 'expo-router';
import { Briefcase, Crown, Sparkles, Ticket } from 'lucide-react-native';
import { useState } from 'react';
import { Text, View } from 'react-native';

import {
  AppButton,
  AppInput,
  HeroBannerCard,
  ScreenShell,
  SectionCard,
  SelectableCard,
} from '@/components/common';
import { registerSchema } from '@/schemas/auth.schema';
import { useAppStore } from '@/store/use-app-store';
import type { PrimaryIntent } from '@/types/models';
import { validateWithZod } from '@/utils/validation';

const INTENTS: {
  id: PrimaryIntent;
  title: string;
  desc: string;
  Icon: typeof Crown;
}[] = [
  {
    id: 'HOST_AND_GUEST',
    title: 'Host & Attend Events',
    desc: 'Create Weddings, Birthdays, Anniversaries & RSVP as Guest',
    Icon: Crown,
  },
  {
    id: 'GUEST_INVITE',
    title: 'Invited Event Guest',
    desc: 'Confirm RSVPs, upload tickets/IDs & check room/cab info',
    Icon: Ticket,
  },
  {
    id: 'VENDOR_PARTNER',
    title: 'Service Provider / Coordinator',
    desc: 'Manage events, catering, decor, fleet or custom services',
    Icon: Briefcase,
  },
];

export default function RegisterScreen() {
  const regFlow = useAppStore((s) => s.regFlow);
  const updateRegFlow = useAppStore((s) => s.updateRegFlow);
  const showToast = useAppStore((s) => s.showToast);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const handleSendOtp = () => {
    const result = validateWithZod(registerSchema, {
      fullName: regFlow.fullName,
      countryCode: regFlow.countryCode,
      mobile: regFlow.mobile,
      primaryIntent: regFlow.primaryIntent,
    });

    if (!result.success) {
      setErrors(result.errors);
      showToast(result.firstError, 'amber');
      return;
    }

    setErrors({});
    const code = String(Math.floor(100000 + Math.random() * 900000));
    updateRegFlow({
      step: 'OTP',
      fullName: result.data.fullName,
      mobile: result.data.mobile,
      generatedOtp: code,
      enteredOtp: code.split(''),
    });
    showToast(
      `6-digit OTP ${code} sent to ${regFlow.countryCode} ${result.data.mobile}`,
    );
    router.push('/(auth)/otp');
  };

  return (
    <ScreenShell
      badge="UtsavOps Onboarding"
      subtitle="Step 1 of 3"
      title="Create Your Account"
      narrow
      keyboardAvoiding
      showRoleSwitcher
      gap={14}
    >
      <HeroBannerCard
        badge="Universal User Account"
        title="One Verified Number for Every Celebration"
        subtitle="Register once with mobile OTP to host events, manage budgets, or auto-sync family invites."
        icon={<Sparkles color="#FBBF24" size={16} />}
      >
        <View className="flex-row gap-1.5 pt-1">
          <View className="flex-1 h-1.5 rounded-full bg-amber-400" />
          <View className="flex-1 h-1.5 rounded-full bg-white/20" />
          <View className="flex-1 h-1.5 rounded-full bg-white/20" />
        </View>
      </HeroBannerCard>

      <SectionCard className="gap-3">
        <AppInput
          label="Full Name"
          required
          value={regFlow.fullName}
          onChangeText={(fullName) => {
            setErrors((e) => ({ ...e, fullName: undefined }));
            updateRegFlow({ fullName });
          }}
          placeholder="Enter your full name"
          error={errors.fullName}
        />

        <View className="gap-1">
          <Text className="text-xs font-bold text-slate-700 dark:text-slate-300">
            Mobile Number *
          </Text>
          <View className="flex-row gap-2">
            <View className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 justify-center self-start">
              <Text className="font-extrabold text-navy-900 dark:text-white text-xs">
                {regFlow.countryCode}
              </Text>
            </View>
            <AppInput
              value={regFlow.mobile}
              keyboardType="phone-pad"
              onChangeText={(mobile) => {
                setErrors((e) => ({ ...e, mobile: undefined }));
                updateRegFlow({ mobile });
              }}
              error={errors.mobile}
              className="flex-1"
            />
          </View>
        </View>

        <View className="gap-2 pt-1">
          <Text className="text-xs font-bold text-navy-900 dark:text-white">
            How will you use UtsavOps?
          </Text>
          {INTENTS.map((item) => {
            const active = regFlow.primaryIntent === item.id;
            const IntentIcon = item.Icon;
            return (
              <SelectableCard
                key={item.id}
                title={item.title}
                subtitle={item.desc}
                selected={active}
                onPress={() => updateRegFlow({ primaryIntent: item.id })}
                icon={
                  <IntentIcon
                    color={active ? '#FBBF24' : '#64748B'}
                    size={16}
                  />
                }
              />
            );
          })}
        </View>

        <AppButton
          label="Send 6-Digit Verification OTP"
          onPress={handleSendOtp}
          variant="accent"
        />
      </SectionCard>
    </ScreenShell>
  );
}
