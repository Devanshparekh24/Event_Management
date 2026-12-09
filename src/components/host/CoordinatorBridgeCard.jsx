import { Pressable, Text, View } from 'react-native';

import { formatLakhs } from '@/utils/formatters';

export function CoordinatorBridgeCard({
  chiefCoordinator,
  totalBudget,
  onAssign,
  onOpenCoordinatorView,
}) {
  return (
    <View className="bg-navy-900 dark:bg-navy-950 rounded-2xl p-3.5 gap-2 border border-navy-800">
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-1">
          <Text className="text-[9px] font-extrabold uppercase tracking-wider text-emerald-300">
            Chief Coordinator Bridge • Host ↔ Guests ↔ Vendors
          </Text>
          <Text className="text-xs font-extrabold text-white mt-1">
            {chiefCoordinator ? chiefCoordinator.name : 'Not Assigned'}
          </Text>
          <Text className="text-[10px] text-slate-300">
            {chiefCoordinator
              ? `${chiefCoordinator.contact} • ${chiefCoordinator.phone}`
              : 'Assign an Event Management Vendor'}
          </Text>
        </View>
        <Pressable
          onPress={onAssign}
          className="px-2.5 py-1.5 rounded-xl bg-amber-500"
        >
          <Text className="text-navy-950 font-extrabold text-[10px]">
            {chiefCoordinator ? 'Change' : '+ Assign'}
          </Text>
        </Pressable>
      </View>

      <View className="flex-row items-center justify-between pt-2 border-t border-white/10">
        <Text className="text-[10px] text-slate-300">
          Sub-Event Budgets:{' '}
          <Text className="text-amber-300 font-bold">{formatLakhs(totalBudget)}</Text>
        </Text>
        <Pressable onPress={onOpenCoordinatorView}>
          <Text className="text-[10px] text-emerald-300 font-bold">
            Open Coordinator View →
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
