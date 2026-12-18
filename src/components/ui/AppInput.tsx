import { type ReactNode, useState } from 'react';
import {
  type KeyboardTypeOptions,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';

import { useThemeControl } from '@/context/theme-context';

export interface AppInputProps {
  label?: string;
  required?: boolean;
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  maxLength?: number;
  multiline?: boolean;
  numberOfLines?: number;
  secureTextEntry?: boolean;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  autoComplete?: TextInputProps['autoComplete'];
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  error?: string;
  className?: string;
  inputClassName?: string;
}

export function AppInput({
  label,
  required = false,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  maxLength,
  multiline = false,
  numberOfLines,
  secureTextEntry = false,
  autoCapitalize,
  autoComplete,
  leftIcon,
  rightIcon,
  error,
  className = '',
  inputClassName = '',
}: AppInputProps) {
  const { isDark } = useThemeControl();
  const [focused, setFocused] = useState(false);

  const borderClass = error
    ? 'border-rose-500 dark:border-rose-400 bg-rose-50/30 dark:bg-rose-950/20'
    : focused
      ? 'border-navy-900 dark:border-amber-400 bg-white dark:bg-slate-900'
      : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-900/80';

  return (
    <View className={`gap-1 ${className}`}>
      {label ? (
        <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300 tracking-tight">
          {label}
          {required ? ' *' : ''}
        </Text>
      ) : null}
      <View
        className={`flex-row items-center px-3.5 rounded-2xl border gap-2 ${borderClass}`}
      >
        {leftIcon}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
          keyboardType={keyboardType}
          maxLength={maxLength}
          multiline={multiline}
          numberOfLines={numberOfLines}
          secureTextEntry={secureTextEntry}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          className={`flex-1 py-2.5 text-xs font-semibold text-slate-900 dark:text-slate-100 ${inputClassName}`}
        />
        {rightIcon}
      </View>
      {error ? (
        <Text className="text-[10.5px] font-semibold text-rose-600 dark:text-rose-400 px-1">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
