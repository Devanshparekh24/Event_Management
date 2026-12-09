import { router } from 'expo-router';
import { UserPlus } from 'lucide-react-native';
import { Pressable, Text } from 'react-native';

import { HouseholdCard } from '@/components/host/HouseholdCard';
import { ResponsiveGrid } from '@/components/ui/ResponsiveGrid';
import { ScreenShell } from '@/components/ui/ScreenShell';
import { useActiveEvent } from '@/hooks/queries/use-event-queries';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';

export default function HostGuestsScreen() {
  const { activeTemplate } = useActiveEvent();
  const { data: households = [] } = useHouseholdsQuery();

  return (
    <ScreenShell
      badge={`${households.length} Groups`}
      subtitle={activeTemplate.title}
      title="Households & Deep-Link Invites"
      rightSlot={
        <Pressable
          onPress={() => router.push('/modals/add-household')}
          className="bg-amber-500 px-3 py-1.5 rounded-xl flex-row items-center gap-1"
        >
          <UserPlus color="#0F213E" size={13} />
          <Text className="text-navy-950 font-extrabold text-[10px]">
            Add Group
          </Text>
        </Pressable>
      }
    >
      <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
        {households.map((hh) => (
          <HouseholdCard key={hh.id} household={hh} />
        ))}
      </ResponsiveGrid>
    </ScreenShell>
  );
}
