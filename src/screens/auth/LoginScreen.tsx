import { router } from "expo-router";
import { LogIn } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { AppButton, ScreenShell, SectionCard } from "@/components/common";
import { useLoginPasswordMutation } from "@/hooks/queries/use-auth-queries";
import { loginPasswordSchema } from "@/schemas/auth.schema";
import {
  EVENT_MASTER_ROUTE,
  MobileNumberField,
  PasswordField,
} from "@/screens/auth/auth-shared";
import { useAppStore } from "@/store/use-app-store";
import { handleError } from "@/utils/error-handler";
import { validateWithZod } from "@/utils/validation";

function LoginScreen() {
  const loginForm = useAppStore((s) => s.loginForm);
  const updateLoginForm = useAppStore((s) => s.updateLoginForm);
  const setSession = useAppStore((s) => s.setSession);
  const showToast = useAppStore((s) => s.showToast);

  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [apiError, setApiError] = useState<string | null>(null);

  const loginPasswordMutation = useLoginPasswordMutation();

  const handlePasswordLogin = async () => {
    setApiError(null);
    const result = validateWithZod(loginPasswordSchema, {
      mobile: loginForm.mobile,
      password: loginForm.password,
    });
    if (!result.success) {
      setErrors(result.errors);
      showToast(result.firstError, "amber");
      return;
    }
    setErrors({});
    try {
      const cleanMobile =result.data.mobile;
      const res = await loginPasswordMutation.mutateAsync({
        mobile: cleanMobile,
        password: result.data.password,
      });
      setSession({ token: res.token, user: res.user });
      updateLoginForm({ password: "" });
      showToast("Signed in successfully!");
      router.replace(EVENT_MASTER_ROUTE);
    } catch (err) {
      handleError(err, { context: "Login", setError: setApiError });
    }
  };

  return (
    <ScreenShell
      badge="UtsavOps Account"
      subtitle="Sign In"
      title="Welcome Back"
      narrow
      keyboardAvoiding
      gap={14}
    >
      <SectionCard className="gap-4">
        {/* Mobile No. */}
        <MobileNumberField
          mobile={loginForm.mobile}
          onChangeMobile={(val) => {
            setErrors((e) => ({ ...e, mobile: undefined }));
            setApiError(null);
            updateLoginForm({ mobile: val });
          }}
          error={errors.mobile}
        />
        {/* Password */}
        <PasswordField
          value={loginForm.password}
          onChangeText={(val) => {
            setErrors((e) => ({ ...e, password: undefined }));
            setApiError(null);
            updateLoginForm({ password: val });
          }}
          error={errors.password}
        />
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
          onPress={() => router.push("/(auth)/register")}
          className="pt-1 items-center"
        >
          <Text className="text-xs font-bold text-blue-600 dark:text-amber-300">
            New here? Create an account
          </Text>
        </Pressable>
      </SectionCard>
    </ScreenShell>
  );
}
export default LoginScreen;
