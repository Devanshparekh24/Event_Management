import { Text, View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { SectionCard } from '@/components/ui/SectionCard';
import { formatInr } from '@/utils/formatters';

export function SubEventCard({ subEvent, index, venueFallback, attendingPax }) {
  const budgetTotal = (subEvent.serviceBudgets || []).reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0,
  );

  return (
    <SectionCard className="gap-2">
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-row items-start gap-2.5 flex-1">
          <View className="bg-navy-900 dark:bg-navy-800 rounded-xl px-2.5 py-1.5 items-center">
            <Text className="text-[9px] font-bold uppercase text-amber-300">#{index + 1}</Text>
            <Text className="text-xs font-extrabold text-white">{subEvent.date}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-xs font-extrabold text-slate-900 dark:text-white">
              {subEvent.name}
            </Text>
            <Text className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
              {subEvent.time}
              {subEvent.endTime ? ` – ${subEvent.endTime}` : ''} •{' '}
              {subEvent.venueArea || venueFallback}
            </Text>
            <Text className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
              Dress: {subEvent.dress} • Budget: {formatInr(budgetTotal)}
            </Text>
          </View>
        </View>
        {typeof attendingPax === 'number' ? (
          <Badge label={`${attendingPax} Pax`} tone="emerald" className="rounded-full" />
        ) : null}
      </View>

      <View className="flex-row flex-wrap gap-1 pt-2 border-t border-slate-100 dark:border-slate-800">
        {subEvent.meals.map((meal) => (
          <Badge key={meal} label={meal} tone="gold" />
        ))}
      </View>
    </SectionCard>
  );
}
