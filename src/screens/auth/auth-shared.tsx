import type { Href } from 'expo-router';
import { Eye, EyeOff, Lock } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { AppInput } from '@/components/common';
import type { RoleKind } from '@/types/models';

export function getRoleHomeRoute(role?: RoleKind): Href {
  if (role === 'GUEST') return '/(guest)';
  if (role === 'VENDOR') return '/(vendor)';
  return '/(host)';
}

interface MobileNumberFieldProps {
  countryCode: string;
  mobile: string;
  onChangeMobile: (mobile: string) => void;
  error?: string;
  label?: string;
  required?: boolean;
  placeholder?: string;
}

export function MobileNumberField({
  countryCode,
  mobile,
  onChangeMobile,
  error,
  label = 'Mobile Number',
  required = true,
  placeholder = '98200 11009',
}: MobileNumberFieldProps) {
  return (
    <View className="gap-1">
      <Text className="text-xs font-bold text-slate-700 dark:text-slate-300">
        {label}
        {required ? ' *' : ''}
      </Text>
      <View className="flex-row gap-2">
        <View className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 justify-center self-start">
          <Text className="font-extrabold text-navy-900 dark:text-white text-xs">
            {countryCode}
          </Text>
        </View>
        <AppInput
          value={mobile}
          keyboardType="phone-pad"
          placeholder={placeholder}
          onChangeText={onChangeMobile}
          error={error}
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
  label = 'Password',
  required = true,
  value,
  onChangeText,
  placeholder = 'Minimum 6 characters',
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
          accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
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
