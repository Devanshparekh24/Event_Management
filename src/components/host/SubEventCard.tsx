import { MapPin, Pencil, Trash2 } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { TouchableRipple } from 'react-native-paper';

import { Badge } from '@/components/ui/Badge';
import { SectionCard } from '@/components/ui/SectionCard';
import { useThemeControl } from '@/context/theme-context';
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
  const { isDark } = useThemeControl();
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

        {onEdit || onDelete ? (
          <View className="flex-row items-center gap-1.5">
            {onEdit ? (
              <TouchableRipple
                borderless
                onPress={onEdit}
                rippleColor={
                  isDark ? 'rgba(255,255,255,0.14)' : 'rgba(27,54,93,0.12)'
                }
                accessibilityRole="button"
                accessibilityLabel={`Edit ${subEvent.name}`}
                className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 items-center justify-center overflow-hidden"
              >
                <Pencil color={isDark ? '#E2E8F0' : '#1B365D'} size={14} />
              </TouchableRipple>
            ) : null}
            {onDelete ? (
              <TouchableRipple
                borderless
                onPress={onDelete}
                rippleColor="rgba(225,29,72,0.16)"
                accessibilityRole="button"
                accessibilityLabel={`Delete ${subEvent.name}`}
                className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 items-center justify-center overflow-hidden"
              >
                <Trash2 color={isDark ? '#FB7185' : '#E11D48'} size={14} />
              </TouchableRipple>
            ) : null}
          </View>
        ) : null}
      </View>
    </SectionCard>
  );
}
