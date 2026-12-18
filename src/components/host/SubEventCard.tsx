import { MapPin } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { CardActionButtons } from '@/components/common/CardActionButtons';
import { Badge } from '@/components/ui/Badge';
import { SectionCard } from '@/components/ui/SectionCard';
import type { SubEvent } from '@/types/models';
import { formatInr } from '@/utils/formatters';

export interface SubEventCardProps {
  subEvent: SubEvent;
  index: number;
  venueFallback?: string;
  attendingPax?: number;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function SubEventCard({
  subEvent,
  index,
  venueFallback,
  attendingPax,
  onEdit,
  onDelete,
}: SubEventCardProps) {
  const displayPax =
    typeof attendingPax === 'number' ? attendingPax : subEvent.expectedPax;
  const budgetTotal = (subEvent.serviceBudgets || []).reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0,
  );

  return (
    <SectionCard className="gap-2.5">
      <View className="flex-row items-start justify-between gap-2.5">
        <View className="flex-row items-start gap-3 flex-1">
          <View className="bg-navy-900 dark:bg-navy-800 rounded-2xl px-2.5 py-2 items-center min-w-[48px]">
            <Text className="text-[9px] font-extrabold uppercase text-amber-300">
              #{index + 1}
            </Text>
            <Text className="text-xs font-extrabold text-white mt-0.5">
              {subEvent.date}
            </Text>
          </View>
          <View className="flex-1 gap-0.5">
            <Text className="text-xs font-extrabold text-slate-900 dark:text-white">
              {subEvent.name}
            </Text>
            <View className="flex-row items-center gap-1">
              <MapPin color="#94A3B8" size={11} />
              <Text
                className="text-[10.5px] font-semibold text-slate-600 dark:text-slate-300 flex-1"
                numberOfLines={1}
              >
                {subEvent.time}
                {subEvent.endTime ? ` – ${subEvent.endTime}` : ''} •{' '}
                {subEvent.venueArea || venueFallback}
              </Text>
            </View>
            <Text className="text-[10px] text-slate-500 dark:text-slate-400">
              Dress: {subEvent.dress} • Budget:{' '}
              <Text className="font-bold text-emerald-700 dark:text-emerald-400">
                {formatInr(budgetTotal)}
              </Text>
            </Text>
          </View>
        </View>
        {typeof displayPax === 'number' ? (
          <Badge
            label={`${displayPax} Pax`}
            tone="emerald"
            className="rounded-full"
          />
        ) : null}
      </View>

      <View className="flex-row items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <View className="flex-row flex-wrap gap-1.5 flex-1">
          {subEvent.meals.map((meal) => (
            <Badge key={meal} label={meal} tone="gold" />
          ))}
        </View>

        <CardActionButtons
          variant="icon"
          onEdit={onEdit}
          onDelete={onDelete}
          itemName={subEvent.name}
        />
      </View>
    </SectionCard>
  );
}
