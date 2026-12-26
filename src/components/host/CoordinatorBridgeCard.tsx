import { Pressable, Text, View } from 'react-native';

import { HeroBannerCard } from '@/components/common/HeroBannerCard';
import type { VendorItem } from '@/types/models';
import { formatLakhs } from '@/utils/formatters';

export interface CoordinatorBridgeCardProps {
  chiefCoordinator: VendorItem | null;
  totalBudget: number;
  onAssign?: () => void;
  onOpenCoordinatorView: () => void;
}

export function CoordinatorBridgeCard({
  chiefCoordinator,
  totalBudget,
  onAssign,
  onOpenCoordinatorView,
}: CoordinatorBridgeCardProps) {
  return (
    <HeroBannerCard
      badge="Chief Coordinator Bridge"
      rightBadge="Host ↔ Guests ↔ Vendors"
      paddingClass="p-4"
    >
      <View className="flex-row items-center justify-between gap-2">
        <View className="flex-1">
          <Text className="text-sm font-extrabold text-white">
            {chiefCoordinator ? chiefCoordinator.name : 'Not Assigned'}
          </Text>
          <Text className="text-[11px] text-slate-300 mt-0.5">
            {chiefCoordinator
              ? `${chiefCoordinator.contact} • ${chiefCoordinator.phone}`
              : 'Assign an Event Management Vendor'}
          </Text>
        </View>
        {onAssign ? (
          <Pressable
            onPress={onAssign}
            className="px-3 py-1.5 rounded-xl bg-amber-500 shadow-sm"
          >
            <Text className="text-navy-950 font-extrabold text-[10.5px]">
              {chiefCoordinator ? 'Change' : '+ Assign'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <View className="flex-row items-center justify-between pt-2.5 border-t border-white/10">
        <Text className="text-[10.5px] text-slate-300">
          Sub-Event Budgets:{' '}
          <Text className="text-amber-300 font-extrabold">
            {formatLakhs(totalBudget)}
          </Text>
        </Text>
        <Pressable
          onPress={onOpenCoordinatorView}
          className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/25"
        >
          <Text className="text-[10px] text-emerald-300 font-bold">
            Coordinator View →
          </Text>
        </Pressable>
      </View>
    </HeroBannerCard>
  );
}
