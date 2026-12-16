import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { SectionCard } from '@/components/ui/SectionCard';

export type KpiSubtitleTone = 'emerald' | 'amber' | 'rose';

export interface KpiCardProps {
  label: string;
  value: string | number;
  unit?: string;
  subtitle?: string;
  subtitleTone?: KpiSubtitleTone;
  icon?: ReactNode;
  iconBgClass?: string;
  onPress?: () => void;
}

export function KpiCard({
  label,
  value,
  unit,
  subtitle,
  subtitleTone = 'emerald',
  icon,
  iconBgClass = 'bg-navy-50 dark:bg-navy-900/50',
  onPress,
}: KpiCardProps) {
  const toneClass =
    subtitleTone === 'rose'
      ? 'text-rose-600 dark:text-rose-400'
      : subtitleTone === 'amber'
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-emerald-700 dark:text-emerald-400';

  const card = (
    <SectionCard className="flex-1 justify-between">
      <View className="flex-row items-center justify-between gap-1.5">
        <Text className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex-1">
          {label}
        </Text>
        {icon ? (
          <View
            className={`w-8 h-8 rounded-2xl items-center justify-center ${iconBgClass}`}
          >
            {icon}
          </View>
        ) : null}
      </View>
      <View className="mt-2 flex-row items-baseline gap-1.5">
        <Text className="text-2xl font-extrabold text-navy-900 dark:text-white tracking-tight">
          {value}
        </Text>
        {unit ? (
          <Text className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
            {unit}
          </Text>
        ) : null}
      </View>
      {subtitle ? (
        <Text className={`text-[10px] font-bold mt-1.5 ${toneClass}`}>
          {subtitle}
        </Text>
      ) : null}
    </SectionCard>
  );

  if (!onPress) return card;

  return (
    <Pressable onPress={onPress} className="flex-1">
      {card}
    </Pressable>
  );
}
