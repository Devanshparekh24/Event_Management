import { router } from "expo-router";
import {
  Briefcase,
  Crown,
  LogIn,
  Mail,
  MapPin,
  Sparkles,
  Ticket,
  User,
} from "lucide-react-native";
import { useState } from "react";
import { Text, View } from "react-native";

import {
  AppButton,
  AppInput,
  HeroBannerCard,
  ScreenShell,
  SectionCard,
  SelectableCard,
} from "@/components/common";
import { useThemeControl } from "@/context/theme-context";
import { useRegisterMutation } from "@/hooks/queries/use-auth-queries";
import { registerSchema } from "@/schemas/auth.schema";
import { MobileNumberField, PasswordField } from "@/screens/auth/auth-shared";
import { useAppStore } from "@/store/use-app-store";
import type { PrimaryIntent } from "@/types/models";
import { handleError } from "@/utils/error-handler";
import { validateWithZod } from "@/utils/validation";

const INTENTS: {
  id: PrimaryIntent;
  title: string;
  desc: string;
  Icon: typeof Crown;
}[] = [
  {
    id: "HOST_AND_GUEST",
    title: "Host & Attend Events",
    desc: "Create Weddings, Birthdays, Anniversaries & RSVP as Guest",
    Icon: Crown,
  },
  {
    id: "GUEST_INVITE",
    title: "Invited Event Guest",
    desc: "Confirm RSVPs, upload tickets/IDs & check room/cab info",
    Icon: Ticket,
  },
  {
    id: "VENDOR_PARTNER",
    title: "Service Provider / Coordinator",
    desc: "Manage events, catering, decor, fleet or custom services",
    Icon: Briefcase,
  },
];

export default function RegisterScreen() {
  const regFlow = useAppStore((s) => s.regFlow);
  const updateRegFlow = useAppStore((s) => s.updateRegFlow);
  const showToast = useAppStore((s) => s.showToast);
  const { isDark } = useThemeControl();

  const registerMutation = useRegisterMutation();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [apiError, setApiError] = useState<string | null>(null);

  const handleRegister = async () => {
    setApiError(null);
    const result = validateWithZod(registerSchema, {
      fullName: regFlow.fullName,
      countryCode: regFlow.countryCode,
      mobile: regFlow.mobile,
      email: regFlow.email,
      city: regFlow.city,
      password,
      primaryIntent: regFlow.primaryIntent,
    });

    if (!result.success) {
      setErrors(result.errors);
      showToast(result.firstError, "amber");
      return;
    }

    if (password !== confirmPassword) {
      const msg = "Passwords do not match";
      setErrors((e) => ({ ...e, confirmPassword: msg }));
      showToast(msg, "amber");
      return;
    }

    setErrors({});
    try {
      const res = await registerMutation.mutateAsync(result.data);
      const code = res.otpPreview || "";
      updateRegFlow({
        step: "OTP",
        purpose: "REGISTER",
        fullName: result.data.fullName,
        mobile: result.data.mobile,
        email: result.data.email ?? "",
        city: result.data.city,
        primaryIntent: result.data.primaryIntent,
        generatedOtp: code,
        enteredOtp: code ? code.split("") : ["", "", "", "", "", ""],
      });
      showToast(
        code
          ? `6-digit OTP ${code} sent to ${regFlow.countryCode} ${result.data.mobile}`
          : `6-digit OTP sent to ${regFlow.countryCode} ${result.data.mobile}`
      );
      router.push("/(auth)/otp");
    } catch (err) {
      handleError(err, { context: "Register", setError: setApiError });
    }
  };

  return (
    <ScreenShell
      badge="UtsavOps Onboarding"
      subtitle="Step 1 · Account Details"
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
        </View>
      </HeroBannerCard>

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
          countryCode={regFlow.countryCode}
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
        {/* Password */}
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
        {/* Confrim Password */}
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
                    color={active ? "#FBBF24" : "#64748B"}
                    size={16}
                  />
                }
              />
            );
          })}
        </View>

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
            onPress={() => router.push("/(auth)/login")}
            variant="outline"
            leftIcon={
              <LogIn color={isDark ? "#FBBF24" : "#1B365D"} size={15} />
            }
          />
        </View>
      </SectionCard>
    </ScreenShell>
  );
}
