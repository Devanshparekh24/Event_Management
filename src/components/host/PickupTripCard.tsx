import { Pencil, Trash2, UserCheck } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { TouchableRipple } from 'react-native-paper';

import { AppButton } from '@/components/ui/AppButton';
import { Badge } from '@/components/ui/Badge';
import { SectionCard } from '@/components/ui/SectionCard';
import { useThemeControl } from '@/context/theme-context';
import type { PickupTrip } from '@/types/models';

export interface PickupTripCardProps {
  trip: PickupTrip;
  groupNames?: string;
  onDispatchPress: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function PickupTripCard({
  trip,
  groupNames,
  onDispatchPress,
  onEdit,
  onDelete,
}: PickupTripCardProps) {
  const { isDark } = useThemeControl();

  return (
    <SectionCard className="gap-2.5">
      <View className="flex-row items-center justify-between gap-2">
        <View className="flex-row items-center gap-1.5 flex-1 flex-wrap">
          <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
            {trip.batchCode} • {trip.hub}
          </Text>
          {trip.direction ? (
            <Badge
              label={trip.direction === 'DEPARTURE DROP' ? 'Drop' : 'Pickup'}
              tone={trip.direction === 'DEPARTURE DROP' ? 'indigo' : 'navy'}
            />
          ) : null}
        </View>
        <Badge
          label={trip.liveStatus}
          tone={trip.liveColor === 'amber' ? 'gold' : 'emerald'}
        />
      </View>

      <Text className="text-[11px] text-slate-600 dark:text-slate-300">
        {trip.window} • {trip.paxCount} Pax • {trip.vehicle}
      </Text>

      <Text className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">
        Groups: {groupNames || 'Unassigned'}
      </Text>

      <View className="flex-row items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70">
        <UserCheck color={isDark ? '#FBBF24' : '#1B365D'} size={13} />
        <Text className="text-[10.5px] font-bold text-slate-600 dark:text-slate-300 flex-1">
          Made by:{' '}
          <Text className="text-navy-900 dark:text-white font-extrabold">
            {trip.createdBy || 'Logistics Desk'}
          </Text>
        </Text>
      </View>

      <View className="flex-row items-center gap-2">
        <AppButton
          label={
            trip.dispatched
              ? `${trip.driverName} (${trip.plateNo}) — Chauffeur`
              : 'Assign Driver & Sync'
          }
          onPress={onDispatchPress}
          variant={trip.dispatched ? 'subtle' : 'accent'}
          size="md"
          fullWidth={false}
          className="flex-1"
        />

        {onEdit ? (
          <TouchableRipple
            borderless
            onPress={onEdit}
            rippleColor={
              isDark ? 'rgba(255,255,255,0.14)' : 'rgba(27,54,93,0.12)'
            }
            accessibilityRole="button"
            accessibilityLabel={`Edit trip ${trip.batchCode}`}
            className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 items-center justify-center overflow-hidden"
          >
            <Pencil color={isDark ? '#E2E8F0' : '#1B365D'} size={15} />
          </TouchableRipple>
        ) : null}

        {onDelete ? (
          <TouchableRipple
            borderless
            onPress={onDelete}
            rippleColor="rgba(225,29,72,0.16)"
            accessibilityRole="button"
            accessibilityLabel={`Delete trip ${trip.batchCode}`}
            className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 items-center justify-center overflow-hidden"
          >
            <Trash2 color={isDark ? '#FB7185' : '#E11D48'} size={15} />
          </TouchableRipple>
        ) : null}
      </View>
    </SectionCard>
  );
}
