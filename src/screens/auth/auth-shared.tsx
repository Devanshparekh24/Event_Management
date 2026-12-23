import type { Href } from "expo-router";
import { Eye, EyeOff, Lock } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { AppInput } from "@/components/common";

export const EVENT_MASTER_ROUTE = "/(events)" as Href;



interface MobileNumberFieldProps {
  mobile: string;
  onChangeMobile: (mobile: string) => void;
  error?: string;
  label?: string;
  required?: boolean;
  placeholder?: string;
  maxLength?: number;
}

export function MobileNumberField({
  mobile,
  onChangeMobile,
  error,
  label = "Mobile Number",
  required = true,
  placeholder = "98200 11009",
  maxLength = 10,
}: MobileNumberFieldProps) {
  return (
    <View className="gap-1">
      <Text className="text-xs font-bold text-slate-700 dark:text-slate-300">
        {label}
        {required ? " *" : ""}
      </Text>
      <View className="flex-row gap-2">
        <AppInput
          value={mobile}
          keyboardType="phone-pad"
          placeholder={placeholder}
          onChangeText={(value) => {
            const numbersOnly = value.replace(/\D/g, "").slice(0, maxLength);
            onChangeMobile(numbersOnly);
          }}
          error={error}
          maxLength={maxLength}
          className="flex-1"
        />
      </View>
    </View>
  );
}

interface PasswordFieldProps {
  label?: string;
  required?: boolean;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string;
}

export function PasswordField({
  label = "Password",
  required = true,
  value,
  onChangeText,
  placeholder = "Minimum 6 characters",
  error,
}: PasswordFieldProps) {
  const [hidden, setHidden] = useState(true);

  return (
    <AppInput
      label={label}
      required={required}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      secureTextEntry={hidden}
      autoCapitalize="none"
      autoComplete="password"
      leftIcon={<Lock color="#64748B" size={15} />}
      rightIcon={
        <Pressable
          onPress={() => setHidden((prev) => !prev)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={hidden ? "Show password" : "Hide password"}
        >
          {hidden ? (
            <Eye color="#64748B" size={16} />
          ) : (
            <EyeOff color="#64748B" size={16} />
          )}
        </Pressable>
      }
      error={error}
    />
  );
}
