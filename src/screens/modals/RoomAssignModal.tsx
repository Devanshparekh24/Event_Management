import { router, useLocalSearchParams } from 'expo-router';

import { ModalShell, SelectableCard } from '@/components/common';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';
import {
  useAssignRoomMutation,
  useRoomsQuery,
} from '@/hooks/queries/use-operations-queries';
import { useAppStore } from '@/store/use-app-store';
import type { Household } from '@/types/models';

export default function RoomAssignModal() {
  const { roomId } = useLocalSearchParams<{ roomId?: string }>();
  const resolvedRoomId = Array.isArray(roomId) ? roomId[0] : roomId;

  const { data: rooms = [] } = useRoomsQuery();
  const { data: households = [] } = useHouseholdsQuery();
  const assignRoomMutation = useAssignRoomMutation();
  const showToast = useAppStore((s) => s.showToast);

  const room = rooms.find((r) => r.id === resolvedRoomId) || rooms[0];
  const residingHouseholds = households.filter(
    (h) => h.stayType === 'RESIDING',
  );

  const handleAssign = async (hh: Household) => {
    await assignRoomMutation.mutateAsync({ roomId: room.id, household: hh });
    showToast(`Assigned Room ${room.roomNo} to ${hh.groupName}`);
    router.back();
  };

  return (
    <ModalShell
      title={`Assign Room ${room.roomNo} (Cap: ${room.capacity})`}
      subtitle={`${room.wing} • ${room.floor}`}
      keyboardAvoiding={false}
    >
      {residingHouseholds.map((hh) => (
        <SelectableCard
          key={hh.id}
          title={hh.groupName}
          subtitle={`${hh.paxCount} Pax • Captain: ${hh.captain}`}
          selected={room.assignedHouseholdId === hh.id}
          onPress={() => handleAssign(hh)}
        />
      ))}
    </ModalShell>
  );
}
