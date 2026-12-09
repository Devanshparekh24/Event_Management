import { Text, View } from 'react-native';

export function ConciergeCard({
  household,
  city,
  roomLabel,
  pickupLabel,
  chiefCoordinator,
}) {
  return (
    <View className="bg-navy-900 dark:bg-navy-950 rounded-2xl p-4 gap-3 border border-navy-800">
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          <Text className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
            Welcome, {household.captain}
          </Text>
          <Text className="text-base font-extrabold text-white mt-0.5">
            {household.groupName}
          </Text>
          <Text className="text-[11px] text-slate-300">
            {household.paxCount} Members •{' '}
            {household.stayType === 'RESIDING' ? 'In-House Guest' : 'Local Visiting Guest'}
          </Text>
        </View>
        <View className="px-2 py-1 rounded-xl bg-white/10">
          <Text className="text-amber-300 text-[10px] font-bold">{city}</Text>
        </View>
      </View>

      <View className="flex-row gap-2 pt-2 border-t border-white/15">
        <View className="flex-1 bg-white/10 rounded-xl p-2.5">
          <Text className="text-[9px] uppercase text-slate-300">Hotel Room</Text>
          <Text className="font-extrabold text-white text-sm mt-0.5">{roomLabel}</Text>
        </View>
        <View className="flex-1 bg-white/10 rounded-xl p-2.5">
          <Text className="text-[9px] uppercase text-slate-300">Station Pickup</Text>
          <Text className="font-extrabold text-emerald-300 text-xs mt-0.5">{pickupLabel}</Text>
        </View>
      </View>

      {chiefCoordinator ? (
        <View className="bg-white/10 rounded-xl p-2.5">
          <Text className="text-[9px] uppercase text-amber-300 font-bold">
            Chief Coordinator Helpdesk
          </Text>
          <Text className="font-bold text-white text-xs mt-0.5">
            {chiefCoordinator.contact} ({chiefCoordinator.name}) • {chiefCoordinator.phone}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
