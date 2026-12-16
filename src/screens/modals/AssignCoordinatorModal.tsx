import { router } from 'expo-router';
import { useState } from 'react';

import { AppButton, ModalShell, SelectableCard } from '@/components/common';
import { useVendorsQuery } from '@/hooks/queries/use-vendor-queries';
import { useAppStore } from '@/store/use-app-store';

export default function AssignCoordinatorModal() {
  const { data: vendors = [] } = useVendorsQuery();
  const chiefCoordinatorVendorId = useAppStore(
    (s) => s.chiefCoordinatorVendorId,
  );
  const setChiefCoordinatorVendorId = useAppStore(
    (s) => s.setChiefCoordinatorVendorId,
  );
  const showToast = useAppStore((s) => s.showToast);

  const organizers = vendors.filter(
    (v) =>
      v.category === 'Event Organizer' ||
      v.services.includes('Event Organizer'),
  );
  const candidates = organizers.length ? organizers : vendors;
  const [selectedId, setSelectedId] = useState(chiefCoordinatorVendorId);

  const handleConfirm = () => {
    setChiefCoordinatorVendorId(selectedId);
    const chosen = vendors.find((v) => v.id === selectedId);
    showToast(
      `Assigned ${chosen ? chosen.name : 'Organizer'} as Chief Coordinator!`,
    );
    router.back();
  };

  return (
    <ModalShell
      title="Assign Chief Coordinator"
      subtitle="Host ↔ Guests ↔ Vendors Bridge"
    >
      {candidates.map((v) => (
        <SelectableCard
          key={v.id}
          title={v.name}
          subtitle={`${v.contact} • ${v.phone}`}
          selected={v.id === selectedId}
          onPress={() => setSelectedId(v.id)}
        />
      ))}

      <AppButton
        label="Confirm Chief Coordinator & Activate Bridge"
        onPress={handleConfirm}
        variant="success"
        className="mt-1"
      />
    </ModalShell>
  );
}
