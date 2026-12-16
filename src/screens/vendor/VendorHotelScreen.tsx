import { Text, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { Badge } from '@/components/ui/Badge';
import { ResponsiveGrid } from '@/components/ui/ResponsiveGrid';
import { ScreenShell } from '@/components/ui/ScreenShell';
import { SectionCard } from '@/components/ui/SectionCard';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';
import { useRoomsQuery } from '@/hooks/queries/use-operations-queries';
import { useAppStore } from '@/store/use-app-store';

export default function VendorHotelScreen() {
  const { data: rooms = [] } = useRoomsQuery();
  const { data: households = [] } = useHouseholdsQuery();
  const showToast = useAppStore((s) => s.showToast);

  const assignedRooms = rooms.filter((r) => Boolean(r.assignedHouseholdId));

  return (
    <ScreenShell
      showBack
      badge="Hotel Front Desk"
      subtitle="Pre-verified guest IDs"
      title="Express Check-In Pack"
      rightSlot={
        <AppButton
          label="Export Pack"
          onPress={() =>
            showToast('Exported Express Check-In ID Manifest (PDF)')
          }
          variant="accent"
          size="sm"
          fullWidth={false}
        />
      }
    >
      <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
        {assignedRooms.map((rm) => {
          const hh = households.find((h) => h.id === rm.assignedHouseholdId);
          if (!hh) return null;
          const verifiedCount = hh.members.filter((m) => m.idMasked).length;
          return (
            <SectionCard key={rm.id} className="gap-1.5">
              <View className="flex-row items-center justify-between">
                <View className="px-2 py-0.5 rounded bg-navy-900 dark:bg-navy-800">
                  <Text className="text-white text-xs font-extrabold">
                    Room {rm.roomNo}
                  </Text>
                </View>
                <Badge
                  label={`IDs Verified (${verifiedCount}/${hh.paxCount})`}
                  tone="emerald"
                />
              </View>
              <Text className="text-xs font-bold text-slate-900 dark:text-white">
                {hh.groupName} • {hh.captain}
              </Text>
              <Text className="text-[10px] text-slate-500 dark:text-slate-400">
                Arrival: {hh.outboundTicket?.arrival || 'TBD'} • {rm.wing} (
                {rm.floor})
              </Text>
            </SectionCard>
          );
        })}
      </ResponsiveGrid>
    </ScreenShell>
  );
}
