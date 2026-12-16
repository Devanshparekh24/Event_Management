import type { ReactNode } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { TouchableRipple } from 'react-native-paper';

export type AppButtonVariant =
  | 'primary'
  | 'accent'
  | 'success'
  | 'outline'
  | 'subtle'
  | 'danger';

export type AppButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_STYLES: Record<
  AppButtonVariant,
  { container: string; text: string; ripple: string }
> = {
  primary: {
    container: 'bg-navy-900 dark:bg-navy-700 shadow-sm',
    text: 'text-white',
    ripple: 'rgba(255,255,255,0.18)',
  },
  accent: {
    container: 'bg-amber-500 shadow-sm',
    text: 'text-navy-950',
    ripple: 'rgba(15,33,62,0.14)',
  },
  success: {
    container: 'bg-emerald-600 shadow-sm',
    text: 'text-white',
    ripple: 'rgba(255,255,255,0.2)',
  },
  outline: {
    container:
      'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700',
    text: 'text-navy-900 dark:text-slate-100',
    ripple: 'rgba(27,54,93,0.1)',
  },
  subtle: {
    container:
      'bg-slate-100 dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700',
    text: 'text-slate-800 dark:text-slate-200',
    ripple: 'rgba(27,54,93,0.08)',
  },
  danger: {
    container: 'bg-rose-600 shadow-sm',
    text: 'text-white',
    ripple: 'rgba(255,255,255,0.2)',
  },
};

const SIZE_STYLES: Record<
  AppButtonSize,
  { container: string; radius: string; text: string }
> = {
  sm: { container: 'px-3 py-1.5', radius: 'rounded-xl', text: 'text-[10.5px]' },
  md: { container: 'px-3.5 py-2.5', radius: 'rounded-xl', text: 'text-xs' },
  lg: { container: 'px-4 py-3.5', radius: 'rounded-2xl', text: 'text-xs' },
};

export interface AppButtonProps {
  label: string;
  onPress?: () => void;
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  textClassName?: string;
}

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  size = 'lg',
  leftIcon,
  rightIcon,
  fullWidth = true,
  loading = false,
  disabled = false,
  className = '',
  textClassName = '',
}: AppButtonProps) {
  const v = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const s = SIZE_STYLES[size] || SIZE_STYLES.lg;

  return (
    <View
      className={`${fullWidth ? 'w-full' : ''} overflow-hidden ${s.radius} ${v.container} ${
        disabled || loading ? 'opacity-60' : ''
      } ${className}`}
    >
      <TouchableRipple
        onPress={onPress}
        disabled={disabled || loading}
        rippleColor={v.ripple}
        className={`flex-row items-center justify-center gap-1.5 ${s.container}`}
      >
        <View className="flex-row items-center justify-center gap-1.5">
          {loading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            leftIcon
          )}
          <Text
            className={`font-extrabold tracking-tight ${v.text} ${s.text} ${textClassName}`}
          >
            {label}
          </Text>
          {rightIcon}
        </View>
      </TouchableRipple>
    </View>
  );
}
