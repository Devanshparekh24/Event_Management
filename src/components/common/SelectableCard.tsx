import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

export interface SelectableCardProps {
  title: string;
  subtitle?: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: ReactNode;
  rightSlot?: ReactNode;
}

export function SelectableCard({
  title,
  subtitle,
  selected = false,
  onPress,
  icon,
  rightSlot,
}: SelectableCardProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`p-3 rounded-xl border flex-row items-center gap-2.5 ${
        selected
          ? 'bg-navy-900 dark:bg-amber-500 border-navy-900 dark:border-amber-500'
          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800'
      }`}
    >
      {icon ? (
        <View
          className={`w-8 h-8 rounded-xl items-center justify-center ${
            selected
              ? 'bg-white/15 dark:bg-navy-950/15'
              : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
          }`}
        >
          {icon}
        </View>
      ) : null}

      <View className="flex-1">
        <Text
          className={`text-xs font-extrabold ${
            selected
              ? 'text-white dark:text-navy-950'
              : 'text-navy-900 dark:text-white'
          }`}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            className={`text-[10px] mt-0.5 ${
              selected
                ? 'text-amber-300 dark:text-navy-900'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>

      {rightSlot}
    </Pressable>
  );
}
