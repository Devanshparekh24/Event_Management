import { router } from 'expo-router';
import { ArrowLeft, BadgeCheck, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { HeroBannerCard } from '@/components/common';
import { AppButton } from '@/components/ui/AppButton';
import { ScreenShell } from '@/components/ui/ScreenShell';
import { SectionCard } from '@/components/ui/SectionCard';
import { useThemeControl } from '@/context/theme-context';
import { otpSchema } from '@/schemas/auth.schema';
import { useAppStore } from '@/store/use-app-store';
import { validateWithZod } from '@/utils/validation';

export default function OtpVerificationScreen() {
  const regFlow = useAppStore((s) => s.regFlow);
  const updateRegFlow = useAppStore((s) => s.updateRegFlow);
  const setEnteredOtpDigit = useAppStore((s) => s.setEnteredOtpDigit);
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);
  const showToast = useAppStore((s) => s.showToast);
  const { isDark } = useThemeControl();
  const [otpError, setOtpError] = useState<string | null>(null);

  const handleVerify = () => {
    const entered = regFlow.enteredOtp.join('');
    const result = validateWithZod(otpSchema, { code: entered });
    if (!result.success) {
      setOtpError(result.firstError);
      showToast(result.firstError, 'amber');
      return;
    }

    if (result.data.code !== regFlow.generatedOtp) {
      const msg = `Invalid OTP. Demo code is ${regFlow.generatedOtp}`;
      setOtpError(msg);
      showToast(msg, 'amber');
      return;
    }

    setOtpError(null);
    setCurrentUser({
      name: `${regFlow.fullName} (Verified)`,
      phone: `${regFlow.countryCode} ${regFlow.mobile}`,
      city: regFlow.city,
      verified: true,
    });
    showToast('Mobile confirmed! Account active.');
    router.replace('/(auth)/verified');
  };

  return (
    <ScreenShell
      badge="UtsavOps Onboarding"
      subtitle="Step 2 of 3"
      title="Verify Mobile Number"
      narrow
      keyboardAvoiding
      gap={14}
    >
      <HeroBannerCard
        badge="OTP Security Check"
        title="Confirm Your Mobile"
        subtitle={`Enter the 6-digit verification code sent to ${regFlow.countryCode} ${regFlow.mobile}.`}
        icon={<ShieldCheck color="#FBBF24" size={16} />}
      >
        <View className="flex-row gap-1.5 pt-1">
          <View className="flex-1 h-1.5 rounded-full bg-emerald-400" />
          <View className="flex-1 h-1.5 rounded-full bg-amber-400" />
          <View className="flex-1 h-1.5 rounded-full bg-white/20" />
        </View>
      </HeroBannerCard>

      <SectionCard className="gap-4">
        <Pressable
          onPress={() => router.back()}
          className="flex-row items-center gap-1.5 self-start px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800"
        >
          <ArrowLeft color={isDark ? '#FBBF24' : '#1B365D'} size={13} />
          <Text className="text-[11px] font-bold text-navy-900 dark:text-amber-300">
            Edit Mobile
          </Text>
        </Pressable>

        <View className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-700/50 flex-row items-center justify-between">
          <Text className="text-xs font-bold text-amber-950 dark:text-amber-200">
            Demo SMS Code: {regFlow.generatedOtp}
          </Text>
          <Pressable
            onPress={() => {
              setOtpError(null);
              updateRegFlow({ enteredOtp: regFlow.generatedOtp.split('') });
            }}
            className="px-3 py-1.5 rounded-xl bg-amber-500"
          >
            <Text className="text-navy-950 font-extrabold text-[11px]">
              Auto-Fill
            </Text>
          </Pressable>
        </View>

        <View className="gap-2">
          <View className="flex-row gap-2 justify-between">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <TextInput
                key={idx}
                maxLength={1}
                keyboardType="number-pad"
                value={regFlow.enteredOtp[idx] || ''}
                onChangeText={(val) => {
                  setOtpError(null);
                  setEnteredOtpDigit(idx, val.replace(/\D/g, '').slice(-1));
                }}
                className={`flex-1 h-13 text-center text-lg font-extrabold rounded-2xl border-2 bg-slate-50 dark:bg-slate-800 text-navy-900 dark:text-white ${
                  otpError
                    ? 'border-rose-500 dark:border-rose-400'
                    : regFlow.enteredOtp[idx]
                      ? 'border-navy-900 dark:border-amber-400'
                      : 'border-slate-200 dark:border-slate-700'
                }`}
              />
            ))}
          </View>
          {otpError ? (
            <Text className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 text-center">
              {otpError}
            </Text>
          ) : null}
        </View>

        <AppButton
          label="Verify OTP & Activate Account"
          onPress={handleVerify}
          variant="success"
          leftIcon={<BadgeCheck color="#FFFFFF" size={16} />}
        />
      </SectionCard>
    </ScreenShell>
  );
}
