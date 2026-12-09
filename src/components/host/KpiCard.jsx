import { Text, View } from 'react-native';

import { SectionCard } from '@/components/ui/SectionCard';

export function KpiCard({
  label,
  value,
  unit,
  subtitle,
  subtitleTone = 'emerald',
  icon,
  iconBgClass = 'bg-navy-50 dark:bg-navy-900/50',
}) {
  const toneClass =
    subtitleTone === 'rose'
      ? 'text-rose-600 dark:text-rose-400'
      : subtitleTone === 'amber'
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-emerald-700 dark:text-emerald-400';

  return (
    <SectionCard className="flex-1">
      <View className="flex-row items-center justify-between gap-1">
        <Text className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex-1">
          {label}
        </Text>
        {icon ? (
          <View className={`w-7 h-7 rounded-xl items-center justify-center ${iconBgClass}`}>
            {icon}
          </View>
        ) : null}
      </View>
      <View className="mt-1.5 flex-row items-baseline gap-1">
        <Text className="text-2xl font-extrabold text-navy-900 dark:text-white">
          {value}
        </Text>
        {unit ? (
          <Text className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {unit}
          </Text>
        ) : null}
      </View>
      {subtitle ? (
        <Text className={`text-[10px] font-semibold mt-1 ${toneClass}`}>{subtitle}</Text>
      ) : null}
    </SectionCard>
  );
}
