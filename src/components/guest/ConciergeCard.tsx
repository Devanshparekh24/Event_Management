import { PhoneCall } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { HeroBannerCard } from '@/components/common/HeroBannerCard';
import { StatStrip } from '@/components/common/StatStrip';
import type { Household, VendorItem } from '@/types/models';

export interface ConciergeCardProps {
  household: Household;
  city: string;
  roomLabel: string;
  pickupLabel: string;
  chiefCoordinator: VendorItem | null;
}

export function ConciergeCard({
  household,
  city,
  roomLabel,
  pickupLabel,
  chiefCoordinator,
}: ConciergeCardProps) {
  return (
    <HeroBannerCard
      badge={`Welcome, ${household.captain}`}
      rightBadge={city}
      title={household.groupName}
      subtitle={`${household.paxCount} Members • ${
        household.stayType === 'RESIDING'
          ? 'In-House Guest'
          : 'Local Visiting Guest'
      }`}
    >
      <StatStrip
        variant="glass"
        className="pt-2 border-t border-white/15"
        items={[
          { label: 'Hotel Room', value: roomLabel, tone: 'light' },
          { label: 'Station Pickup', value: pickupLabel, tone: 'emerald' },
        ]}
      />

      {chiefCoordinator ? (
        <View className="bg-white/10 border border-white/10 rounded-2xl p-3 flex-row items-center gap-2.5">
          <View className="w-8 h-8 rounded-xl bg-emerald-500/20 items-center justify-center">
            <PhoneCall color="#6EE7B7" size={14} />
          </View>
          <View className="flex-1">
            <Text className="text-[9.5px] uppercase text-amber-300 font-extrabold tracking-wider">
              Chief Coordinator Helpdesk
            </Text>
            <Text className="font-bold text-white text-xs mt-0.5">
              {chiefCoordinator.contact} ({chiefCoordinator.name}) •{' '}
              {chiefCoordinator.phone}
            </Text>
          </View>
        </View>
      ) : null}
    </HeroBannerCard>
  );
}
