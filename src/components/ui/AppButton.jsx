import { Pressable, Text } from 'react-native';

const VARIANT_STYLES = {
  primary: {
    container: 'bg-navy-900 dark:bg-navy-700',
    text: 'text-white',
  },
  accent: {
    container: 'bg-amber-500',
    text: 'text-navy-950',
  },
  success: {
    container: 'bg-emerald-600',
    text: 'text-white',
  },
  outline: {
    container:
      'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700',
    text: 'text-navy-900 dark:text-slate-100',
  },
  subtle: {
    container:
      'bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700',
    text: 'text-slate-800 dark:text-slate-200',
  },
  danger: {
    container: 'bg-rose-600',
    text: 'text-white',
  },
};

const SIZE_STYLES = {
  sm: { container: 'px-2.5 py-1.5 rounded-xl', text: 'text-[10px]' },
  md: { container: 'px-3 py-2.5 rounded-xl', text: 'text-xs' },
  lg: { container: 'px-4 py-3 rounded-2xl', text: 'text-xs' },
};

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  size = 'lg',
  leftIcon,
  rightIcon,
  fullWidth = true,
  className = '',
  textClassName = '',
}) {
  const v = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const s = SIZE_STYLES[size] || SIZE_STYLES.lg;

  return (
    <Pressable
      onPress={onPress}
      className={`${fullWidth ? 'w-full' : ''} flex-row items-center justify-center gap-1.5 ${v.container} ${s.container} ${className}`}
    >
      {leftIcon}
      <Text className={`font-extrabold ${v.text} ${s.text} ${textClassName}`}>
        {label}
      </Text>
      {rightIcon}
    </Pressable>
  );
}
