import { router } from 'expo-router';
import { LogIn, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import {
  AppButton,
  HeroBannerCard,
  ScreenShell,
  SectionCard,
} from '@/components/common';
import { useLoginPasswordMutation } from '@/hooks/queries/use-auth-queries';
import { loginPasswordSchema } from '@/schemas/auth.schema';
import { MobileNumberField, PasswordField, getRoleHomeRoute } from '@/screens/auth/auth-shared';
import { useAppStore } from '@/store/use-app-store';
import { handleError } from '@/utils/error-handler';
import { validateWithZod } from '@/utils/validation';

export default function LoginScreen() {
  const regFlow = useAppStore((s) => s.regFlow);
  const showToast = useAppStore((s) => s.showToast);

  const loginPasswordMutation = useLoginPasswordMutation();

  const [countryCode] = useState(regFlow.countryCode || '+91');
  const [mobile, setMobile] = useState(
    regFlow.step === 'VERIFIED' && regFlow.mobile
      ? regFlow.mobile
      : '9876543210',
  );
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [apiError, setApiError] = useState<string | null>(null);

  const handlePasswordLogin = async () => {
    setApiError(null);
    const result = validateWithZod(loginPasswordSchema, {
      countryCode,
      mobile,
      password,
    });
    if (!result.success) {
      setErrors(result.errors);
      showToast(result.firstError, 'amber');
      return;
    }

    setErrors({});
    try {
      const cleanMobile =
        result.data.mobile.replace(/\D/g, '') || result.data.mobile;
      const res = await loginPasswordMutation.mutateAsync({
        countryCode: result.data.countryCode,
        mobile: cleanMobile,
        password: result.data.password,
      });
      showToast(`Welcome back, ${res.user.name}!`);
      router.replace(getRoleHomeRoute(res.role));
    } catch (err) {
      handleError(err, { context: 'Login', setError: setApiError });
    }
  };

  const fillDemoAccount = () => {
    setErrors({});
    setApiError(null);
    setMobile('9876543210');
    setPassword('devansh');
    showToast('Test credentials filled');
  };

  return (
    <ScreenShell
      badge="UtsavOps Account"
      subtitle="Host · Guest · Coordinator"
      title="Welcome Back"
      narrow
      keyboardAvoiding
      showRoleSwitcher
      gap={14}
    >
      <HeroBannerCard
        badge="Secure Sign In"
        title="Access Your Celebrations"
        subtitle="Sign in with your mobile number and password to manage events, RSVPs, and hospitality."
        icon={<ShieldCheck color="#FBBF24" size={16} />}
      />

      <SectionCard className="gap-4">
        <MobileNumberField
          countryCode={countryCode}
          mobile={mobile}
          placeholder="9876543210"
          onChangeMobile={(val) => {
            setErrors((e) => ({ ...e, mobile: undefined }));
            setApiError(null);
            setMobile(val);
          }}
          error={errors.mobile}
        />

        <PasswordField
          value={password}
          onChangeText={(val) => {
            setErrors((e) => ({ ...e, password: undefined }));
            setApiError(null);
            setPassword(val);
          }}
          error={errors.password}
        />

        <View className="p-2.5 rounded-xl bg-amber-50/90 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-700/40 flex-row items-center justify-between gap-2">
          <Text className="flex-1 text-[11px] font-semibold text-amber-950 dark:text-amber-200">
            Test User: 9876543210 · Pass: devansh
          </Text>
          <Pressable
            onPress={fillDemoAccount}
            className="px-2.5 py-1 rounded-lg bg-amber-500"
          >
            <Text className="text-[10.5px] font-extrabold text-navy-950">
              Fill
            </Text>
          </Pressable>
        </View>

        {apiError ? (
          <View className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
            <Text className="text-xs font-semibold text-rose-700 dark:text-rose-300">
              {apiError}
            </Text>
          </View>
        ) : null}

        <AppButton
          label="Sign In"
          onPress={handlePasswordLogin}
          loading={loginPasswordMutation.isPending}
          variant="primary"
          leftIcon={<LogIn color="#FFFFFF" size={16} />}
        />

        <Pressable
          onPress={() => router.push('/(auth)/register')}
          className="pt-1 items-center"
        >
          <Text className="text-xs font-bold text-navy-900 dark:text-amber-300">
            New here? Create an account
          </Text>
        </Pressable>
      </SectionCard>
    </ScreenShell>
  );
}
