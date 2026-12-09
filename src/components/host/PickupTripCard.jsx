import { Text, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { Badge } from '@/components/ui/Badge';
import { SectionCard } from '@/components/ui/SectionCard';

export function PickupTripCard({ trip, groupNames, onDispatchPress }) {
  return (
    <SectionCard className="gap-2">
      <View className="flex-row items-center justify-between gap-2">
        <Text className="text-xs font-extrabold text-navy-900 dark:text-white flex-1">
          {trip.batchCode} • {trip.hub}
        </Text>
        <Badge
          label={trip.liveStatus}
          tone={trip.liveColor === 'amber' ? 'gold' : 'emerald'}
        />
      </View>
      <Text className="text-[11px] text-slate-600 dark:text-slate-300">
        {trip.window} • {trip.paxCount} Pax • {trip.vehicle}
      </Text>
      <Text className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">
        Groups: {groupNames}
      </Text>
      <AppButton
        label={
          trip.dispatched
            ? `${trip.driverName} (${trip.plateNo}) — Edit`
            : 'Assign Driver & Push to Guest App'
        }
        onPress={onDispatchPress}
        variant={trip.dispatched ? 'subtle' : 'accent'}
        size="md"
      />
    </SectionCard>
  );
}
