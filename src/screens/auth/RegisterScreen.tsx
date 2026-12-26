import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { Calendar, LogIn, Mail, MapPin, User } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import {
  AppButton,
  AppInput,
  ScreenShell,
  SectionCard,
} from '@/components/common';
import { useThemeControl } from '@/context/theme-context';
import { useRegisterMutation } from '@/hooks/queries/use-auth-queries';
import { registerSchema } from '@/schemas/auth.schema';
import { MobileNumberField, PasswordField } from '@/screens/auth/auth-shared';
import { useAppStore } from '@/store/use-app-store';
import { handleError } from '@/utils/error-handler';
import { normalizeMobileDigits } from '@/utils/phone';
import { validateWithZod } from '@/utils/validation';

function formatLocalIsoDate(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function parseDobOrDefault(dob: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
    const [y, m, d] = dob.split('-').map(Number);
    const parsed = new Date(y, m - 1, d);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date(1998, 4, 14);
}

export default function RegisterScreen() {
  const regFlow = useAppStore((s) => s.regFlow);
  const updateRegFlow = useAppStore((s) => s.updateRegFlow);
  const showToast = useAppStore((s) => s.showToast);
  const { isDark } = useThemeControl();

  const registerMutation = useRegisterMutation();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showDobPicker, setShowDobPicker] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [apiError, setApiError] = useState<string | null>(null);

  const handleDobChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    if (Platform.OS === 'android') {
      setShowDobPicker(false);
    }
    if (event.type === 'set' && selectedDate) {
      setErrors((e) => ({ ...e, dob: undefined }));
      setApiError(null);
      updateRegFlow({ dob: formatLocalIsoDate(selectedDate) });
    }
  };

  const handleRegister = async () => {
    setApiError(null);
    const result = validateWithZod(registerSchema, {
      fullName: regFlow.fullName,
      mobile: regFlow.mobile,
      email: regFlow.email,
      city: regFlow.city,
      dob: regFlow.dob,
      password,
      primaryIntent: regFlow.primaryIntent,
    });

    if (!result.success) {
      setErrors(result.errors);
      showToast(result.firstError, 'amber');
      return;
    }

    if (password !== confirmPassword) {
      const msg = 'Passwords do not match';
      setErrors((e) => ({ ...e, confirmPassword: msg }));
      showToast(msg, 'amber');
      return;
    }

    setErrors({});
    try {
      const cleanMobile = normalizeMobileDigits(result.data.mobile);
      const res = await registerMutation.mutateAsync({
        ...result.data,
        mobile: cleanMobile,
      });
      updateRegFlow({
        step: 'OTP',
        purpose: 'REGISTER',
        fullName: result.data.fullName,
        mobile: cleanMobile,
        email: result.data.email ?? '',
        city: result.data.city,
        dob: result.data.dob,
        primaryIntent: result.data.primaryIntent,
      });
      setPassword('');
      setConfirmPassword('');
      showToast("Account created successfully", "green");
      router.replace('/(auth)/login')
    } catch (err) {
      handleError(err, { context: 'Register', setError: setApiError });
    }
  };

  return (
    <ScreenShell
      badge="UtsavOps Onboarding"
      subtitle="Step 1 · Account Details"
      title="Create Your Account"
      narrow
      keyboardAvoiding
      gap={14}
    >
      <SectionCard className="gap-3">
        <AppInput
          label="Full Name"
          required
          value={regFlow.fullName}
          onChangeText={(fullName) => {
            setErrors((e) => ({ ...e, fullName: undefined }));
            setApiError(null);
            updateRegFlow({ fullName });
          }}
          placeholder="Enter your full name"
          leftIcon={<User color="#64748B" size={15} />}
          error={errors.fullName}
        />

        <MobileNumberField
          mobile={regFlow.mobile}
          onChangeMobile={(mobile) => {
            setErrors((e) => ({ ...e, mobile: undefined }));
            setApiError(null);
            updateRegFlow({ mobile });
          }}
          error={errors.mobile}
        />
        <AppInput
          label="Email Address (Optional)"
          value={regFlow.email}
          onChangeText={(email) => {
            setErrors((e) => ({ ...e, email: undefined }));
            setApiError(null);
            updateRegFlow({ email });
          }}
          placeholder="rohan.singhania@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          leftIcon={<Mail color="#64748B" size={15} />}
          error={errors.email}
        />
        <AppInput
          label="City"
          required
          value={regFlow.city}
          onChangeText={(city) => {
            setErrors((e) => ({ ...e, city: undefined }));
            setApiError(null);
            updateRegFlow({ city });
          }}
          placeholder="e.g. Surat, Gujarat"
          leftIcon={<MapPin color="#64748B" size={15} />}
          error={errors.city}
        />

        <View className="gap-1.5">
          <AppInput
            label="Date of Birth (YYYY-MM-DD)"
            required
            value={regFlow.dob}
            onChangeText={(dob) => {
              setErrors((e) => ({ ...e, dob: undefined }));
              setApiError(null);
              updateRegFlow({ dob });
            }}
            placeholder="1998-05-14"
            keyboardType="numbers-and-punctuation"
            maxLength={10}
            leftIcon={<Calendar color="#64748B" size={15} />}
            rightIcon={
              Platform.OS !== 'web' ? (
                <Pressable
                  onPress={() => setShowDobPicker((prev) => !prev)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Pick Date of Birth"
                >
                  <Calendar
                    color={isDark ? '#FBBF24' : '#1B365D'}
                    size={16}
                  />
                </Pressable>
              ) : undefined
            }
            error={errors.dob}
          />

          {showDobPicker && Platform.OS !== 'web' ? (
            <DateTimePicker
              value={parseDobOrDefault(regFlow.dob)}
              mode="date"
              maximumDate={new Date()}
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleDobChange}
            />
          ) : null}
        </View>

        <PasswordField
          label="Password"
          value={password}
          onChangeText={(val) => {
            setErrors((e) => ({ ...e, password: undefined }));
            setApiError(null);
            setPassword(val);
          }}
          error={errors.password}
        />
        <PasswordField
          label="Confirm Password"
          value={confirmPassword}
          placeholder="Re-enter your password"
          onChangeText={(val) => {
            setErrors((e) => ({ ...e, confirmPassword: undefined }));
            setApiError(null);
            setConfirmPassword(val);
          }}
          error={errors.confirmPassword}
        />
        {apiError ? (
          <View className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
            <Text className="text-xs font-semibold text-rose-700 dark:text-rose-300">
              {apiError}
            </Text>
          </View>
        ) : null}

        <AppButton
          label="Register"
          onPress={handleRegister}
          loading={registerMutation.isPending}
          variant="accent"
        />
        <View className="pt-2 border-t border-slate-100 dark:border-slate-800 gap-2">
          <Text className="text-[11.5px] text-center text-slate-500 dark:text-slate-400">
            Already registered with UtsavOps?
          </Text>
          <AppButton
            label="Already have an account? Sign In"
            onPress={() => router.push('/(auth)/login')}
            variant="outline"
            leftIcon={
              <LogIn color={isDark ? '#FBBF24' : '#1B365D'} size={15} />
            }
          />
        </View>
      </SectionCard>
    </ScreenShell>
  );
}
