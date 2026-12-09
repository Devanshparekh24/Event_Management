import { Text, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { SectionCard } from '@/components/ui/SectionCard';

export function RoomCard({ room, household, onAssignPress }) {
  return (
    <SectionCard className="flex-row items-center justify-between gap-2">
      <View className="flex-1">
        <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
          Room {room.roomNo} • {room.wing}
        </Text>
        <Text className="text-[10px] text-slate-500 dark:text-slate-400">
          {room.floor} • {room.category} (Cap: {room.capacity})
        </Text>
        <Text className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">
          {household ? `${household.groupName} (${room.assignedPax} Pax)` : 'Unassigned'}
        </Text>
      </View>
      <AppButton
        label={household ? 'Reassign' : '+ Assign'}
        onPress={onAssignPress}
        variant="subtle"
        size="sm"
        fullWidth={false}
      />
    </SectionCard>
  );
}
