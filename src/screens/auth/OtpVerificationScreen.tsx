import { router } from 'expo-router';
import {
  ArrowLeft,
  BadgeCheck,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react-native';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import {
  AppButton,
  HeroBannerCard,
  ScreenShell,
  SectionCard,
} from '@/components/common';
import { useThemeControl } from '@/context/theme-context';
import {
  useSendOtpMutation,
  useVerifyOtpMutation,
} from '@/hooks/queries/use-auth-queries';
import { otpSchema } from '@/schemas/auth.schema';
import { EVENT_MASTER_ROUTE } from '@/screens/auth/auth-shared';
import { useAppStore } from '@/store/use-app-store';
import { handleError } from '@/utils/error-handler';
import { validateWithZod } from '@/utils/validation';

const RESEND_COOLDOWN_SEC = 30;
const OTP_SLOTS = [0, 1, 2, 3, 4, 5] as const;

export default function OtpVerificationScreen() {
  const regFlow = useAppStore((s) => s.regFlow);
  const updateRegFlow = useAppStore((s) => s.updateRegFlow);
  const updateLoginForm = useAppStore((s) => s.updateLoginForm);
  const setEnteredOtpDigit = useAppStore((s) => s.setEnteredOtpDigit);
  const showToast = useAppStore((s) => s.showToast);
  const { isDark } = useThemeControl();

  const verifyOtpMutation = useVerifyOtpMutation();
  const sendOtpMutation = useSendOtpMutation();

  const [otpError, setOtpError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_COOLDOWN_SEC);
  const inputRefs = useRef<(ComponentRef<typeof TextInput> | null)[]>([]);

  const isLoginFlow = regFlow.purpose === 'LOGIN';

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handleDigitChange = (idx: number, raw: string) => {
    setOtpError(null);
    const digits = raw.replace(/\D/g, '');

    // Handle pasting multiple digits or single digit input
    if (digits.length > 1) {
      const next = [...regFlow.enteredOtp];
      for (let offset = 0; offset < 6 - idx && offset < digits.length; offset++) {
        next[idx + offset] = digits[offset];
      }
      updateRegFlow({ enteredOtp: next.slice(0, 6) });
      const targetIndex = Math.min(idx + digits.length, 5);
      inputRefs.current[targetIndex]?.focus();
      return;
    }

    const digit = digits.slice(-1);
    setEnteredOtpDigit(idx, digit);
    if (digit && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyPress = (idx: number, key: string) => {
    if (key === 'Backspace' && !regFlow.enteredOtp[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handleResend = async () => {
    if (secondsLeft > 0 || sendOtpMutation.isPending) return;
    setOtpError(null);

    if (!isLoginFlow) {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      updateRegFlow({
        generatedOtp: code,
        enteredOtp: ['', '', '', '', '', ''],
      });
      setSecondsLeft(RESEND_COOLDOWN_SEC);
      showToast(`New demo OTP: ${code}`);
      return;
    }

    try {
      const res = await sendOtpMutation.mutateAsync({
        countryCode: regFlow.countryCode,
        mobile: regFlow.mobile,
        purpose: regFlow.purpose,
      });
      const code = res.otpPreview || '';
      updateRegFlow({
        generatedOtp: code,
        enteredOtp: code ? code.split('') : ['', '', '', '', '', ''],
      });
      setSecondsLeft(RESEND_COOLDOWN_SEC);
      showToast(
        code
          ? `New OTP ${code} sent to ${regFlow.mobile}`
          : `New OTP sent to ${regFlow.mobile}`,
      );
    } catch (err) {
      handleError(err, { context: 'ResendOtp', setError: setOtpError });
    }
  };

  const handleVerify = async () => {
    const entered = regFlow.enteredOtp.join('');
    const result = validateWithZod(otpSchema, { code: entered });
    if (!result.success) {
      setOtpError(result.firstError);
      showToast(result.firstError, 'amber');
      return;
    }

    setOtpError(null);

    if (!isLoginFlow) {
      if (regFlow.generatedOtp && result.data.code !== regFlow.generatedOtp) {
        const msg = `Invalid OTP. Demo code is ${regFlow.generatedOtp}`;
        setOtpError(msg);
        showToast(msg, 'amber');
        return;
      }

      updateRegFlow({
        step: 'VERIFIED',
        enteredOtp: ['', '', '', '', '', ''],
      });
      updateLoginForm({ mobile: regFlow.mobile, password: '' });
      showToast('Mobile verified! Please sign in to continue.');
      router.replace('/(auth)/login');
      return;
    }

    try {
      const res = await verifyOtpMutation.mutateAsync({
        countryCode: regFlow.countryCode,
        mobile: regFlow.mobile,
        code: result.data.code,
        purpose: regFlow.purpose,
        fullName: regFlow.fullName,
        email: regFlow.email,
        city: regFlow.city,
        primaryIntent: regFlow.primaryIntent,
      });

      showToast(`Welcome back, ${res.user.name || res.user.mobile || ''}!`);
      router.replace(EVENT_MASTER_ROUTE);
    } catch (err) {
      handleError(err, { context: 'VerifyOtp', setError: setOtpError });
    }
  };

  return (
    <ScreenShell
      badge={isLoginFlow ? 'UtsavOps Sign In' : 'UtsavOps Onboarding'}
      subtitle={isLoginFlow ? 'OTP Verification' : 'Step 2 · Verify OTP'}
      title="Verify Mobile Number"
      narrow
      keyboardAvoiding
      gap={14}
    >
      <HeroBannerCard
        badge={isLoginFlow ? 'Login Security Check' : 'OTP Security Check'}
        title={isLoginFlow ? 'Confirm Login OTP' : 'Confirm Your Mobile'}
        subtitle={`Enter the 6-digit verification code sent to ${regFlow.countryCode} ${regFlow.mobile}.`}
        icon={<ShieldCheck color="#FBBF24" size={16} />}
      >
        {isLoginFlow ? null : (
          <View className="flex-row gap-1.5 pt-1">
            <View className="flex-1 h-1.5 rounded-full bg-emerald-400" />
            <View className="flex-1 h-1.5 rounded-full bg-amber-400" />
          </View>
        )}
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

        {regFlow.generatedOtp ? (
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
        ) : null}

        <View className="gap-2">
          <View className="flex-row gap-2 justify-between">
            {OTP_SLOTS.map((idx) => (
              <TextInput
                key={idx}
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                maxLength={6}
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                value={regFlow.enteredOtp[idx] || ''}
                onChangeText={(val) => handleDigitChange(idx, val)}
                onKeyPress={({ nativeEvent }) =>
                  handleKeyPress(idx, nativeEvent.key)
                }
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

        <View className="flex-row items-center justify-between pt-1">
          <Text className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Didn&apos;t receive the SMS?
          </Text>
          {secondsLeft > 0 ? (
            <Text className="text-[11px] font-bold text-slate-400 dark:text-slate-500">
              Resend in {secondsLeft}s
            </Text>
          ) : (
            <Pressable
              onPress={handleResend}
              disabled={sendOtpMutation.isPending}
              className="flex-row items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800"
            >
              <RefreshCw
                color={isDark ? '#FBBF24' : '#1B365D'}
                size={12}
              />
              <Text className="text-[11px] font-bold text-navy-900 dark:text-amber-300">
                {sendOtpMutation.isPending ? 'Sending...' : 'Resend OTP'}
              </Text>
            </Pressable>
          )}
        </View>

        <AppButton
          label={
            isLoginFlow
              ? 'Verify OTP & Sign In'
              : 'Verify OTP & Continue to Login'
          }
          onPress={handleVerify}
          loading={verifyOtpMutation.isPending}
          variant="success"
          leftIcon={<BadgeCheck color="#FFFFFF" size={16} />}
        />
      </SectionCard>
    </ScreenShell>
  );
}
