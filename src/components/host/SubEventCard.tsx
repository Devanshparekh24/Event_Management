import { Calendar, MapPin } from 'lucide-react-native';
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
  const titleText = subEvent.venueArea || subEvent.name || venueFallback || 'Sub-Event';
  const hasRange =
    Boolean(subEvent.fromDate || subEvent.toDate) &&
    (subEvent.fromDate !== subEvent.date || subEvent.toDate !== subEvent.date);
  const hasCustomTime = Boolean(subEvent.time && subEvent.time !== 'TBD');

  return (
    <SectionCard className="gap-2.5">
      <View className="flex-row items-start justify-between gap-2.5">
        <View className="flex-row items-start gap-3 flex-1">
          <View className="bg-navy-900 dark:bg-navy-800 rounded-2xl px-2.5 py-2 items-center min-w-[54px]">
            <Text className="text-[9px] font-extrabold uppercase text-amber-300">
              #{index + 1}
            </Text>
            <Text className="text-[11px] font-extrabold text-white mt-0.5">
              {subEvent.date || 'TBD'}
            </Text>
          </View>
          <View className="flex-1 gap-1">
            <Text
              className="text-xs font-extrabold text-slate-900 dark:text-white"
              numberOfLines={1}
            >
              {titleText}
            </Text>

            <View className="flex-row items-center gap-1">
              <MapPin color="#94A3B8" size={11} />
              <Text
                className="text-[10.5px] font-semibold text-slate-600 dark:text-slate-300 flex-1"
                numberOfLines={1}
              >
                {[
                  subEvent.city,
                  hasCustomTime
                    ? `${subEvent.time}${subEvent.endTime ? ` – ${subEvent.endTime}` : ''}`
                    : null,
                ]
                  .filter(Boolean)
                  .join(' • ') || 'Venue configured'}
              </Text>
            </View>

            {hasRange ? (
              <View className="flex-row items-center gap-1">
                <Calendar color="#94A3B8" size={11} />
                <Text className="text-[10px] text-slate-500 dark:text-slate-400">
                  {subEvent.fromDate || subEvent.date} →{' '}
                  {subEvent.toDate || subEvent.date}
                </Text>
              </View>
            ) : null}

            {budgetTotal > 0 ? (
              <Text className="text-[10px] text-slate-500 dark:text-slate-400">
                Budget:{' '}
                <Text className="font-bold text-emerald-700 dark:text-emerald-400">
                  {formatInr(budgetTotal)}
                </Text>
              </Text>
            ) : null}
          </View>
        </View>
        {typeof displayPax === 'number' && displayPax > 0 ? (
          <Badge
            label={`${displayPax} Pax`}
            tone="emerald"
            className="rounded-full"
          />
        ) : null}
      </View>

      {onEdit || onDelete || subEvent.city ? (
        <View className="flex-row items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <View className="flex-row flex-wrap gap-1.5 flex-1">
            {subEvent.city ? (
              <Badge label={subEvent.city} tone="navy" />
            ) : null}
            {subEvent.date ? (
              <Badge label={subEvent.date} tone="gold" />
            ) : null}
          </View>

          <CardActionButtons
            variant="icon"
            onEdit={onEdit}
            onDelete={onDelete}
            itemName={titleText}
          />
        </View>
      ) : null}
    </SectionCard>
  );
}
