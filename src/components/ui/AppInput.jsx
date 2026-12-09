import { Text, TextInput, View } from 'react-native';

import { useThemeControl } from '@/context/theme-context';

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
  leftIcon,
  error,
  className = '',
  inputClassName = '',
}) {
  const { isDark } = useThemeControl();

  return (
    <View className={`gap-1 ${className}`}>
      {label ? (
        <Text className="text-xs font-bold text-slate-700 dark:text-slate-300">
          {label}
          {required ? ' *' : ''}
        </Text>
      ) : null}
      <View
        className={`flex-row items-center px-3 rounded-xl border bg-white dark:bg-slate-900 gap-2 ${
          error
            ? 'border-rose-500 dark:border-rose-400'
            : 'border-slate-300 dark:border-slate-700'
        }`}
      >
        {leftIcon}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
          keyboardType={keyboardType}
          maxLength={maxLength}
          multiline={multiline}
          numberOfLines={numberOfLines}
          className={`flex-1 py-2.5 text-xs font-semibold text-slate-900 dark:text-slate-100 ${inputClassName}`}
        />
      </View>
      {error ? (
        <Text className="text-[10.5px] font-semibold text-rose-600 dark:text-rose-400">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
